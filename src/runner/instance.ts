import { PythonRunner } from "./PythonRunner";

// One shared Python runner for the whole site, so moving between pages doesn't reload Python.
// Add ?input=replay to the address to try the fallback input mode on purpose.
const params = new URLSearchParams(location.search);

export const runner = new PythonRunner(new URL(`${import.meta.env.BASE_URL}pyodide/`, location.href).href, {
  forceReplay: params.get("input") === "replay",
});
