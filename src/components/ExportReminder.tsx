// Reminds learners to export: college computers can clear saved progress.
// Shows once they've pressed Check since their last export. "Not now" hides it for 30 minutes.
import { useState } from "react";
import { hasUnexportedWork } from "../progress/model";
import { exportProgress } from "../progress/files";
import { useProgress } from "../progress/store";

const SNOOZE_KEY = "unit2-export-reminder-snoozed";
const SNOOZE_MS = 30 * 60 * 1000;

function snoozedUntil(): number {
  try {
    return Number(sessionStorage.getItem(SNOOZE_KEY) ?? 0);
  } catch {
    return 0;
  }
}

export function ExportReminder() {
  const { progress, saveState } = useProgress();
  const [, setTick] = useState(0);
  const checkedSinceExport = Object.values(progress.steps).some(
    (step) => step.attempts > 0 && (!progress.lastExportAt || step.lastAt > progress.lastExportAt),
  );
  const memoryOnly = saveState === "memory-only";
  const due = memoryOnly ? Object.keys(progress.steps).length > 0 : hasUnexportedWork(progress) && checkedSinceExport;
  if (!due || Date.now() < snoozedUntil()) return null;

  const exportNow = async () => {
    if (!(await exportProgress())) location.hash = "#/progress";
  };
  const snooze = () => {
    try {
      sessionStorage.setItem(SNOOZE_KEY, String(Date.now() + SNOOZE_MS));
    } catch {
      // Can't remember the choice; it'll show again.
    }
    setTick((n) => n + 1);
  };

  return (
    <div className="export-reminder" role="region" aria-label="Export reminder">
      <p>
        {memoryOnly
          ? "This browser can't save your work. Export your progress before you close the tab."
          : "Your work is only saved in this browser. College computers can clear it, so export your progress before you leave."}
      </p>
      <button type="button" onClick={exportNow}>
        Export my progress
      </button>
      <button type="button" className="secondary" onClick={snooze}>
        Not now
      </button>
    </div>
  );
}
