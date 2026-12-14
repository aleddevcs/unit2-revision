import { runner } from "../runner/instance";
import { useRunnerState } from "../runner/useRunner";

export function RunnerStatus() {
  const { state, info, error } = useRunnerState();
  const mode = runner.inputMode === "live" ? "live input" : "replay input (fallback)";
  let text: string;
  if (state === "loading") text = "Starting Python…";
  else if (state === "failed") text = `Python couldn't start: ${error ?? "unknown error"}`;
  else text = `Python ${info?.pythonVersion} ready (${((info?.loadMs ?? 0) / 1000).toFixed(1)}s), ${mode}`;
  return (
    <p className={`runner-status runner-${state}`} role="status">
      {text}
    </p>
  );
}
