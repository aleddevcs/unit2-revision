import { useEffect, useState } from "react";
import { runner } from "./instance";
import type { ReadyInfo, RunnerState } from "./PythonRunner";

export function useRunnerState(): { state: RunnerState; info?: ReadyInfo; error?: string } {
  const [snapshot, setSnapshot] = useState({ state: runner.state, info: runner.info, error: runner.error });
  useEffect(
    () => runner.subscribe((state, info, error) => setSnapshot({ state, info, error })),
    [],
  );
  return snapshot;
}
