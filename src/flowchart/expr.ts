// Reading and working out what learners type in flowchart shapes, in the exam's pseudocode style:
//   set total = total + price      found = TRUE      names[i] = searchName?      output "Not Found", i
// It's deliberately forgiving: = or == for "equals", <> or != for "not equal", AND/and, x or × for times.
// Variable names ignore case, because learners often type Item in one shape and item in another.

export type Value = number | string | boolean | Value[];

export class FlowError extends Error {}

type Token =
  | { t: "num"; v: number }
  | { t: "str"; v: string }
  | { t: "name"; v: string }
  | { t: "op"; v: string };

const KEYWORDS = new Set(["and", "or", "not", "div", "mod", "true", "false"]);
const OPS = ["<=", ">=", "<>", "!=", "==", "≤", "≥", "≠", "=", "<", ">", "+", "-", "*", "×", "/", "÷", "(", ")", "[", "]", ","];
const QUOTES: Record<string, string> = { '"': '"', "'": "'", "“": "”", "‘": "’", "”": "”", "’": "’" };

export function tokenize(text: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (ch in QUOTES) {
      const close = QUOTES[ch];
      let j = i + 1;
      while (j < text.length && text[j] !== close && !(close === '"' && text[j] === "”")) j++;
      if (j >= text.length) throw new FlowError(`The text ${text.slice(i)} is missing its closing speech mark.`);
      tokens.push({ t: "str", v: text.slice(i + 1, j) });
      i = j + 1;
      continue;
    }
    const num = /^(\d+\.?\d*|\.\d+)/.exec(text.slice(i));
    if (num) {
      tokens.push({ t: "num", v: Number(num[1]) });
      i += num[1].length;
      continue;
    }
    const name = /^[A-Za-z_][A-Za-z0-9_]*/.exec(text.slice(i));
    if (name) {
      tokens.push({ t: "name", v: name[0] });
      i += name[0].length;
      continue;
    }
    const op = OPS.find((o) => text.startsWith(o, i));
    if (!op) throw new FlowError(`"${ch}" isn't something a flowchart shape can use.`);
    tokens.push({ t: "op", v: op });
    i += op.length;
  }
  return tokens;
}

export type Expr =
  | { t: "lit"; v: Value }
  | { t: "var"; name: string }
  | { t: "index"; name: string; args: Expr[] }
  | { t: "call"; name: string; args: Expr[] }
  | { t: "not"; e: Expr }
  | { t: "neg"; e: Expr }
  | { t: "bin"; op: string; l: Expr; r: Expr };

const NORMAL_OP: Record<string, string> = { "==": "=", "!=": "<>", "≠": "<>", "≤": "<=", "≥": ">=", "×": "*", "÷": "/" };

class Parser {
  private pos = 0;
  constructor(private tokens: Token[], private source: string) {}

  private peek(): Token | undefined {
    return this.tokens[this.pos];
  }
  private isOp(...ops: string[]): boolean {
    const tok = this.peek();
    return tok?.t === "op" && ops.includes(tok.v);
  }
  private isWord(...words: string[]): boolean {
    const tok = this.peek();
    return tok?.t === "name" && words.includes(tok.v.toLowerCase());
  }
  private expectOp(op: string) {
    if (!this.isOp(op)) throw new FlowError(`Expected "${op}" in: ${this.source}`);
    this.pos++;
  }

  parseAll(): Expr {
    const e = this.parseOr();
    if (this.pos < this.tokens.length) throw new FlowError(`Couldn't make sense of: ${this.source}`);
    return e;
  }
  /** A comma-separated list, for output shapes. */
  parseList(): Expr[] {
    const items = [this.parseOr()];
    while (this.isOp(",")) {
      this.pos++;
      items.push(this.parseOr());
    }
    if (this.pos < this.tokens.length) throw new FlowError(`Couldn't make sense of: ${this.source}`);
    return items;
  }
  private parseOr(): Expr {
    let l = this.parseAnd();
    while (this.isWord("or")) {
      this.pos++;
      l = { t: "bin", op: "or", l, r: this.parseAnd() };
    }
    return l;
  }
  private parseAnd(): Expr {
    let l = this.parseNot();
    while (this.isWord("and")) {
      this.pos++;
      l = { t: "bin", op: "and", l, r: this.parseNot() };
    }
    return l;
  }
  private parseNot(): Expr {
    if (this.isWord("not")) {
      this.pos++;
      return { t: "not", e: this.parseNot() };
    }
    return this.parseCompare();
  }
  private parseCompare(): Expr {
    const l = this.parseSum();
    if (this.isOp("=", "==", "<>", "!=", "≠", "<", "<=", ">", ">=", "≤", "≥")) {
      const op = (this.tokens[this.pos++] as { v: string }).v;
      return { t: "bin", op: NORMAL_OP[op] ?? op, l, r: this.parseSum() };
    }
    return l;
  }
  private parseSum(): Expr {
    let l = this.parseProduct();
    while (this.isOp("+", "-")) {
      const op = (this.tokens[this.pos++] as { v: string }).v;
      l = { t: "bin", op, l, r: this.parseProduct() };
    }
    return l;
  }
  private parseProduct(): Expr {
    let l = this.parseUnary();
    while (this.isOp("*", "×", "/", "÷") || this.isWord("div", "mod")) {
      const tok = this.tokens[this.pos++] as { v: string };
      const op = NORMAL_OP[tok.v] ?? tok.v.toLowerCase();
      l = { t: "bin", op, l, r: this.parseUnary() };
    }
    return l;
  }
  private parseUnary(): Expr {
    if (this.isOp("-")) {
      this.pos++;
      return { t: "neg", e: this.parseUnary() };
    }
    if (this.isOp("+")) {
      this.pos++;
      return this.parseUnary();
    }
    return this.parsePrimary();
  }
  private parseArgs(close: string): Expr[] {
    const args: Expr[] = [];
    if (this.isOp(close)) {
      this.pos++;
      return args;
    }
    args.push(this.parseOr());
    while (this.isOp(",")) {
      this.pos++;
      args.push(this.parseOr());
    }
    this.expectOp(close);
    return args;
  }
  private parsePrimary(): Expr {
    const tok = this.peek();
    if (!tok) throw new FlowError(`Something is missing at the end of: ${this.source}`);
    this.pos++;
    if (tok.t === "num") return { t: "lit", v: tok.v };
    if (tok.t === "str") return { t: "lit", v: tok.v };
    if (tok.t === "op" && tok.v === "(") {
      const e = this.parseOr();
      this.expectOp(")");
      return e;
    }
    if (tok.t === "name") {
      const lower = tok.v.toLowerCase();
      if (lower === "true" || lower === "false") return { t: "lit", v: lower === "true" };
      if (KEYWORDS.has(lower)) throw new FlowError(`"${tok.v}" is in the wrong place in: ${this.source}`);
      if (this.isOp("[")) {
        this.pos++;
        return { t: "index", name: tok.v, args: this.parseArgs("]") };
      }
      if (this.isOp("(")) {
        this.pos++;
        return { t: "call", name: tok.v, args: this.parseArgs(")") };
      }
      return { t: "var", name: tok.v };
    }
    throw new FlowError(`"${tok.v}" is in the wrong place in: ${this.source}`);
  }
}

export function parseExpr(text: string): Expr {
  return new Parser(tokenize(text), text.trim()).parseAll();
}

export function parseList(text: string): Expr[] {
  if (!text.trim()) return [];
  return new Parser(tokenize(text), text.trim()).parseList();
}

/** Variables, by lower-case name. */
export type Memory = Map<string, Value>;

export function show(value: Value): string {
  if (typeof value === "boolean") return value ? "TRUE" : "FALSE";
  if (typeof value === "number") return Number.isInteger(value) ? String(value) : String(Number(value.toPrecision(10)));
  if (Array.isArray(value)) return `[${value.map(show).join(", ")}]`;
  return value;
}

function describe(e: Expr): string {
  switch (e.t) {
    case "var":
      return e.name;
    case "index":
      return `${e.name}[…]`;
    default:
      return "that";
  }
}

function num(value: Value, what: string): number {
  if (typeof value === "number") return value;
  if (typeof value === "string" && /^\s*-?(\d+\.?\d*|\.\d+)\s*$/.test(value)) return Number(value);
  throw new FlowError(`${what} should be a number, but it's ${typeof value === "boolean" ? show(value) : `"${show(value)}"`}.`);
}

function equal(a: Value, b: Value): boolean {
  if (typeof a === "number" || typeof b === "number") {
    const isNum = (v: Value) => typeof v === "number" || (typeof v === "string" && /^\s*-?(\d+\.?\d*|\.\d+)\s*$/.test(v));
    if (isNum(a) && isNum(b)) return Math.abs(num(a, "") - num(b, "")) < 1e-9;
  }
  return show(a).trim() === show(b).trim();
}

function lookupIndex(memory: Memory, name: string, indexes: number[]): Value {
  let value = memory.get(name.toLowerCase());
  if (value === undefined) throw new FlowError(`There's no list called ${name}.`);
  for (const index of indexes) {
    if (!Array.isArray(value)) throw new FlowError(`${name} isn't a list, so it can't use [ ].`);
    if (!Number.isInteger(index) || index < 0 || index >= value.length) {
      throw new FlowError(`${name}[${indexes.join(", ")}] doesn't exist: ${name} has positions 0 to ${value.length - 1}.`);
    }
    value = value[index];
  }
  return value as Value;
}

export function evaluate(e: Expr, memory: Memory): Value {
  switch (e.t) {
    case "lit":
      return e.v;
    case "var": {
      const value = memory.get(e.name.toLowerCase());
      if (value === undefined) throw new FlowError(`${e.name} hasn't been given a value yet.`);
      return value;
    }
    case "index":
      return lookupIndex(
        memory,
        e.name,
        e.args.map((a) => num(evaluate(a, memory), `The position in ${e.name}[ ]`)),
      );
    case "call": {
      const name = e.name.toLowerCase();
      const args = e.args.map((a) => evaluate(a, memory));
      if ((name === "length" || name === "len") && args.length === 1 && (Array.isArray(args[0]) || typeof args[0] === "string")) return args[0].length;
      if (name === "int" && args.length === 1) return Math.trunc(num(args[0], "INT( )"));
      throw new FlowError(`${e.name}( ) isn't something flowcharts here understand. Try LENGTH(list) or INT(x).`);
    }
    case "not": {
      const v = evaluate(e.e, memory);
      if (typeof v !== "boolean") throw new FlowError("NOT needs a TRUE or FALSE value.");
      return !v;
    }
    case "neg":
      return -num(evaluate(e.e, memory), describe(e.e));
    case "bin": {
      if (e.op === "and" || e.op === "or") {
        const l = evaluate(e.l, memory);
        const r = evaluate(e.r, memory);
        if (typeof l !== "boolean" || typeof r !== "boolean") throw new FlowError(`${e.op.toUpperCase()} joins two conditions, like x > 1 ${e.op.toUpperCase()} x < 10.`);
        return e.op === "and" ? l && r : l || r;
      }
      const l = evaluate(e.l, memory);
      const r = evaluate(e.r, memory);
      switch (e.op) {
        case "=":
          return equal(l, r);
        case "<>":
          return !equal(l, r);
        case "<":
        case "<=":
        case ">":
        case ">=": {
          const bothText = typeof l === "string" && typeof r === "string" && !(/^\s*-?[\d.]+\s*$/.test(l) && /^\s*-?[\d.]+\s*$/.test(r));
          const a = bothText ? l : num(l, describe(e.l));
          const b = bothText ? r : num(r, describe(e.r));
          return e.op === "<" ? a < b : e.op === "<=" ? a <= b : e.op === ">" ? a > b : a >= b;
        }
        case "+":
          if (typeof l === "string" && typeof r === "string" && !(/^\s*-?[\d.]+\s*$/.test(l) && /^\s*-?[\d.]+\s*$/.test(r))) return l + r;
          return num(l, describe(e.l)) + num(r, describe(e.r));
        case "-":
          return num(l, describe(e.l)) - num(r, describe(e.r));
        case "*":
          return num(l, describe(e.l)) * num(r, describe(e.r));
        case "/": {
          const d = num(r, describe(e.r));
          if (d === 0) throw new FlowError("It divides by 0.");
          return num(l, describe(e.l)) / d;
        }
        case "div":
        case "mod": {
          const d = num(r, describe(e.r));
          if (d === 0) throw new FlowError("It divides by 0.");
          const n = num(l, describe(e.l));
          return e.op === "div" ? Math.floor(n / d) : n - Math.floor(n / d) * d;
        }
      }
      throw new FlowError(`Unknown operator ${e.op}.`);
    }
  }
}

/** Put a value into a variable or a list position. */
export function assign(target: string, value: Value, memory: Memory) {
  const indexed = /^([A-Za-z_]\w*)\s*\[(.+)\]$/.exec(target.trim());
  if (!indexed) {
    memory.set(target.trim().toLowerCase(), value);
    return;
  }
  const name = indexed[1].toLowerCase();
  const indexes = parseList(indexed[2]).map((a) => num(evaluate(a, memory), `The position in ${indexed[1]}[ ]`));
  if (!memory.has(name)) memory.set(name, []);
  let list = memory.get(name);
  for (let k = 0; k < indexes.length; k++) {
    if (!Array.isArray(list)) throw new FlowError(`${indexed[1]} isn't a list, so it can't use [ ].`);
    const index = indexes[k];
    if (!Number.isInteger(index) || index < 0 || index > 10_000) throw new FlowError(`${indexed[1]}[${indexes.join(", ")}] isn't a position a list can have.`);
    if (k === indexes.length - 1) list[index] = value;
    else {
      if (!Array.isArray(list[index])) list[index] = [];
      list = list[index];
    }
  }
}

/** Turn a typed-in value into a number if it looks like one. */
export function inputValue(text: string): Value {
  return /^\s*-?(\d+\.?\d*|\.\d+)\s*$/.test(text) ? Number(text) : text;
}
