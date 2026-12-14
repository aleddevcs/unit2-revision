import { useEffect, useState } from "react";
import { RunnerStatus } from "../components/RunnerStatus";
import { runner } from "../runner/instance";

type Verdict = "pass" | "warn" | "fail" | "pending";
interface Row {
  name: string;
  verdict: Verdict;
  detail: string;
}

function browserName(): string {
  const brands = (navigator as Navigator & { userAgentData?: { brands: { brand: string; version: string }[] } }).userAgentData?.brands;
  const named = brands?.filter((b) => !/not.?a.?brand/i.test(b.brand) && b.brand !== "Chromium");
  if (named?.length) return named.map((b) => `${b.brand} ${b.version}`).join(", ");
  return navigator.userAgent;
}

async function environmentRows(): Promise<Row[]> {
  const rows: Row[] = [];
  rows.push({ name: "Browser", verdict: "pass", detail: browserName() });

  const swSupported = "serviceWorker" in navigator;
  const controlled = swSupported && navigator.serviceWorker.controller !== null;
  rows.push({
    name: "Service worker",
    verdict: controlled ? "pass" : swSupported ? "warn" : "fail",
    detail: controlled
      ? "Running (needed for live input on GitHub Pages)."
      : swSupported
        ? "Supported but not controlling this page. Try reloading once. If it stays like this, service workers may be blocked."
        : "Not available. Service workers may be blocked by college policy or private browsing.",
  });

  rows.push({
    name: "Cross-origin isolation",
    verdict: globalThis.crossOriginIsolated ? "pass" : "warn",
    detail: globalThis.crossOriginIsolated ? "On." : "Off, so the site will use replay input instead of live input.",
  });

  rows.push({
    name: "SharedArrayBuffer",
    verdict: typeof SharedArrayBuffer !== "undefined" && globalThis.crossOriginIsolated ? "pass" : "warn",
    detail: typeof SharedArrayBuffer !== "undefined" ? "Available." : "Not available.",
  });

  rows.push({
    name: "Input mode",
    verdict: runner.inputMode === "live" ? "pass" : "warn",
    detail:
      runner.inputMode === "live"
        ? "Live: input() waits for the learner, like IDLE."
        : "Replay (fallback): works, but the program reruns from the start after each answer.",
  });

  try {
    const persisted = navigator.storage?.persist ? await navigator.storage.persist() : false;
    const estimate = navigator.storage?.estimate ? await navigator.storage.estimate() : undefined;
    const quotaMb = estimate?.quota ? Math.round(estimate.quota / 1024 / 1024) : undefined;
    rows.push({
      name: "Saved progress storage",
      verdict: persisted ? "pass" : "warn",
      detail: `${persisted ? "Persistent storage granted." : "Not marked persistent: the browser may clear saved progress, so learners must export."}${quotaMb ? ` Space available: about ${quotaMb} MB.` : ""}`,
    });
  } catch (error) {
    rows.push({ name: "Saved progress storage", verdict: "warn", detail: String(error) });
  }

  rows.push(await indexedDbRow());
  return rows;
}

function indexedDbRow(): Promise<Row> {
  return new Promise((resolve) => {
    const name = "Browser database (IndexedDB)";
    try {
      const request = indexedDB.open("unit2-diagnostics", 1);
      request.onupgradeneeded = () => request.result.createObjectStore("probe");
      request.onerror = () => resolve({ name, verdict: "fail", detail: `Can't open: ${request.error?.message}` });
      request.onsuccess = () => {
        const db = request.result;
        const tx = db.transaction("probe", "readwrite");
        const value = `ok-${Date.now()}`;
        tx.objectStore("probe").put(value, "test");
        tx.oncomplete = () => {
          const read = db.transaction("probe").objectStore("probe").get("test");
          read.onsuccess = () => {
            db.close();
            resolve(
              read.result === value
                ? { name, verdict: "pass", detail: "Saved and read back a test value." }
                : { name, verdict: "fail", detail: "Read back the wrong value." },
            );
          };
          read.onerror = () => resolve({ name, verdict: "fail", detail: String(read.error) });
        };
        tx.onerror = () => resolve({ name, verdict: "fail", detail: String(tx.error) });
      };
    } catch (error) {
      resolve({ name, verdict: "fail", detail: String(error) });
    }
  });
}

async function pythonRows(update: (rows: Row[]) => void): Promise<Row[]> {
  const rows: Row[] = [];
  const push = (row: Row) => {
    rows.push(row);
    update([...rows]);
  };

  try {
    const info = await runner.ready;
    push({
      name: "Python starts",
      verdict: "pass",
      detail: `Python ${info.pythonVersion} (Pyodide ${info.pyodideVersion}) loaded in ${(info.loadMs / 1000).toFixed(1)}s.`,
    });
  } catch (error) {
    push({ name: "Python starts", verdict: "fail", detail: String(error) });
    return rows;
  }

  // input(): answer automatically, the same way a learner would.
  const answers = ["ab", "3"];
  const inputRun = await runner.runInteractive(
    'word = input("Word? ")\ntimes = int(input("Times? "))\nprint(word * times)\n',
    {},
    { onOutput: () => undefined, requestInput: async () => answers.shift() ?? null },
    10_000,
  );
  push({
    name: `input() (${runner.inputMode} mode)`,
    verdict: inputRun.status === "ok" && inputRun.output.includes("ababab") ? "pass" : "fail",
    detail: inputRun.status === "ok" ? "Asked twice and used both answers." : `Status: ${inputRun.status}. Output: ${inputRun.output}`,
  });

  const fileRun = await runner.runScripted(
    'with open("stockDetails.txt", "a") as f:\n    f.write("C999".ljust(20) + "\\n")\nwith open("stockDetails.txt") as f:\n    print(len(f.readlines()))\n',
    { "stockDetails.txt": "C001\n" },
    [],
  );
  const fileOk = fileRun.status === "ok" && fileRun.output.trim() === "2" && (fileRun.files["stockDetails.txt"] ?? "").includes("C999");
  push({
    name: "Files: write and read back",
    verdict: fileOk ? "pass" : "fail",
    detail: fileOk ? "Starter file mounted, appended to, and read back by the page." : `Status: ${fileRun.status}. Output: ${fileRun.output}`,
  });

  const stopStarted = performance.now();
  const loop = runner.runScripted("while True:\n    pass\n", {}, [], 30_000);
  setTimeout(() => runner.stop(), 1000);
  const stopped = await loop;
  await runner.ready;
  const afterStop = await runner.runScripted('print("back")\n', {}, []);
  const recovered = stopped.status === "stopped" && afterStop.output.trim() === "back";
  push({
    name: "Stop button",
    verdict: recovered ? "pass" : "fail",
    detail: recovered
      ? `Stopped an endless loop and restarted Python in ${((performance.now() - stopStarted) / 1000 - 1).toFixed(1)}s.`
      : `Status: ${stopped.status}, then: ${afterStop.status}`,
  });

  const timed = await runner.runScripted("while True:\n    pass\n", {}, [], 2_000);
  await runner.ready;
  push({
    name: "Time limit",
    verdict: timed.status === "timeout" ? "pass" : "fail",
    detail: timed.status === "timeout" ? "An endless loop was stopped automatically after 2 seconds." : `Status: ${timed.status}`,
  });

  return rows;
}

const icon: Record<Verdict, string> = { pass: "✓", warn: "!", fail: "✗", pending: "…" };

export function DiagnosticsPage() {
  const [envRows, setEnvRows] = useState<Row[]>([]);
  const [pyRows, setPyRows] = useState<Row[]>([]);
  const [running, setRunning] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    void environmentRows().then(setEnvRows);
  }, []);

  const runPythonChecks = async () => {
    setRunning(true);
    setPyRows([]);
    setCopied(false);
    try {
      await pythonRows(setPyRows);
    } finally {
      setRunning(false);
    }
  };

  const report = [...envRows, ...pyRows].map((row) => `${icon[row.verdict]} ${row.name}: ${row.detail}`).join("\n");
  const copy = async () => {
    await navigator.clipboard.writeText(`Unit 2 revision site: diagnostics\n${new Date().toISOString()}\n${location.href}\n\n${report}`);
    setCopied(true);
  };

  const table = (rows: Row[]) => (
    <table className="diagnostics">
      <thead>
        <tr>
          <th scope="col">Result</th>
          <th scope="col">Check</th>
          <th scope="col">Details</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.name} className={row.verdict}>
            <td>
              <span aria-hidden="true">{icon[row.verdict]}</span> {row.verdict}
            </td>
            <th scope="row">{row.name}</th>
            <td>{row.detail}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <div className="page">
      <h2>College machine check</h2>
      <p>
        Open this page on a college computer, press <strong>Run Python checks</strong>, then <strong>Copy report</strong> and
        paste it back to whoever is building the site. Nothing is sent anywhere automatically.
      </p>
      <h3>Browser</h3>
      {envRows.length ? table(envRows) : <p>Checking…</p>}
      <h3>Python</h3>
      <div className="toolbar">
        <button type="button" onClick={runPythonChecks} disabled={running}>
          {running ? "Running checks…" : "Run Python checks"}
        </button>
        <button type="button" onClick={copy} disabled={running || envRows.length === 0}>
          {copied ? "Copied" : "Copy report"}
        </button>
        <RunnerStatus />
      </div>
      {pyRows.length > 0 && table(pyRows)}
      <p className="small">
        To try the fallback input mode on purpose, open <a href="?input=replay#/check">this page with replay input</a>.{" "}
        <a href="./#/check">Back to normal mode</a>.
      </p>
    </div>
  );
}
