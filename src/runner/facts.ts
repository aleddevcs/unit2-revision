// What harness.py reports for function and static checks.

/** Plain data: string, number, boolean, null, or a list/dictionary of those. */
export type PlainValue = string | number | boolean | null | PlainValue[] | { [key: string]: PlainValue };

/** After a check called one function. */
export interface CallResult {
  /** A function with this name exists. */
  found: boolean;
  callable?: boolean;
  /** Python's repr() of the return value. */
  repr?: string;
  /** The return value, if it can be written as JSON (tuples become lists). */
  json?: PlainValue;
  jsonable?: boolean;
}

export interface ScopeFacts {
  /** for, while, if, elif, else, def, return, try, with, break, continue, class, global, import, lambda */
  constructs: string[];
  /** Names of functions and methods called: print, input, strip, append, ... */
  calls: string[];
  opens: number;
  /** Line numbers of open() calls that aren't `with open(...) as f`. */
  opensOutsideWith: number[];
  loops: {
    /** valid = False ... while valid == False: ... valid = True */
    flag: number;
    /** ... of which use an if/elif chain inside. */
    flagIfElif: number;
    /** Flag loops that never set the flag to True, so never end. */
    flagNeverTrue: number;
    /** Flag loops with no `valid = False` before them. */
    flagNotStarted: number;
    whileTrue: number;
  };
}

/** The shape of a program, found without running it. */
export interface CodeFacts {
  syntaxError: { line: number; message: string } | null;
  functions?: string[];
  /** "" is the whole program; otherwise a function's name. */
  scopes?: Record<string, ScopeFacts>;
  comments?: { total: number; new: number; uncommentedFunctions: string[] };
  internalError?: string;
}
