// Export and import of progress files. Downloads are made in the browser; nothing is uploaded.
import { exportFileName, makeExport, mergeProgress, readExport, type Progress } from "./model";
import { progressStore } from "./store";

/** Download the progress file. Returns false if there's no cypher yet (the caller should ask for one). */
export async function exportProgress(): Promise<boolean> {
  await progressStore.load();
  const { progress } = progressStore.current;
  if (!progress.cypher) return false;
  const now = new Date();
  const file = await makeExport(progress, now.toISOString());
  const blob = new Blob([JSON.stringify(file, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = exportFileName(progress.cypher, now);
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  await progressStore.update((p) => ({ ...p, lastExportAt: now.toISOString() }));
  return true;
}

export type ImportOutcome = { ok: true; message: string } | { ok: false; message: string } | { ok: "cancelled" };

function describe(progress: Progress): string {
  const steps = Object.keys(progress.steps).length;
  return `${steps} step${steps === 1 ? "" : "s"}`;
}

/**
 * Load a progress file. Progress for the same cypher (or into an empty browser) is combined with what's here.
 * Progress for a different cypher replaces what's here, after `confirmReplace` says yes.
 */
export async function importProgress(file: File, confirmReplace: (here: string, there: string) => boolean): Promise<ImportOutcome> {
  if (file.size > 5_000_000) return { ok: false, message: "That file is too big to be a progress file." };
  const result = await readExport(await file.text());
  if (!result.ok) return { ok: false, message: result.error };
  const incoming = result.progress;
  const here = progressStore.current.progress;
  const hasWorkHere = Object.keys(here.steps).length > 0;
  const differentLearner = hasWorkHere && here.cypher !== "" && incoming.cypher !== "" && here.cypher !== incoming.cypher;
  const exported = new Date(result.exportedAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
  if (differentLearner) {
    if (!confirmReplace(here.cypher, incoming.cypher)) return { ok: "cancelled" };
    await progressStore.update(() => ({ ...incoming, lastExportAt: result.exportedAt }));
    return { ok: true, message: `Loaded ${incoming.cypher}'s progress (${describe(incoming)}), exported ${exported}. ${here.cypher}'s progress was removed from this browser.` };
  }
  await progressStore.update((current) => mergeProgress(current, incoming));
  const who = incoming.cypher ? `${incoming.cypher}'s` : "the";
  return { ok: true, message: `Loaded ${who} progress (${describe(incoming)}), exported ${exported}, and combined it with this browser's.` };
}
