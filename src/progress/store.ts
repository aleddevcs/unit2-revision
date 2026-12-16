// Keeps progress in IndexedDB, in this browser only. Nothing is sent anywhere.
// - Every change reads, changes and writes the record in one transaction, so two open tabs don't overwrite each other.
// - Other tabs are told about changes (BroadcastChannel) and reload.
// - If IndexedDB isn't available (some private windows), progress lives in memory and the page says so.
import { useSyncExternalStore } from "react";
import { emptyProgress, type Progress } from "./model";

const DB_NAME = "unit2-revision";
const STORE = "progress";
const KEY = "me";
const OPEN_TIMEOUT_MS = 3_000;

export type SaveState = "loading" | "saved" | "saving" | "memory-only";

export interface ProgressSnapshot {
  progress: Progress;
  saveState: SaveState;
  /** Whether the browser agreed not to clear our storage: null until asked. */
  persisted: boolean | null;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") return reject(new Error("IndexedDB isn't available"));
    const timer = setTimeout(() => reject(new Error("IndexedDB didn't open")), OPEN_TIMEOUT_MS);
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => {
      clearTimeout(timer);
      resolve(request.result);
    };
    request.onerror = () => {
      clearTimeout(timer);
      reject(request.error ?? new Error("IndexedDB failed"));
    };
    request.onblocked = () => {
      clearTimeout(timer);
      reject(new Error("IndexedDB is blocked by another tab"));
    };
  });
}

/** Fill in anything missing from a stored record (e.g. saved by an older version of the site). */
function normalise(stored: unknown): Progress {
  const base = emptyProgress();
  if (stored === null || typeof stored !== "object") return base;
  return { ...base, ...(stored as Partial<Progress>) };
}

export class ProgressStore {
  private db: IDBDatabase | null = null;
  private snapshot: ProgressSnapshot = { progress: emptyProgress(), saveState: "loading", persisted: null };
  private listeners = new Set<() => void>();
  private channel: BroadcastChannel | null = null;
  private loaded: Promise<void> | null = null;
  private pending = 0;
  private askedToPersist = false;

  /** Load saved progress. Safe to call more than once. */
  load(): Promise<void> {
    this.loaded ??= this.open();
    return this.loaded;
  }

  private async open(): Promise<void> {
    try {
      this.db = await openDb();
      this.set({ progress: await this.read(), saveState: "saved" });
      if (typeof BroadcastChannel !== "undefined") {
        this.channel = new BroadcastChannel("unit2-progress");
        this.channel.onmessage = () => void this.reload();
      }
      if (navigator.storage?.persisted) this.set({ persisted: await navigator.storage.persisted() });
    } catch {
      this.db = null;
      this.set({ saveState: "memory-only" });
    }
  }

  private read(): Promise<Progress> {
    return new Promise((resolve, reject) => {
      const request = this.db!.transaction(STORE, "readonly").objectStore(STORE).get(KEY);
      request.onsuccess = () => resolve(normalise(request.result));
      request.onerror = () => reject(request.error);
    });
  }

  private async reload(): Promise<void> {
    if (this.db) this.set({ progress: await this.read() });
  }

  get current(): ProgressSnapshot {
    return this.snapshot;
  }

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  private set(change: Partial<ProgressSnapshot>): void {
    this.snapshot = { ...this.snapshot, ...change };
    for (const listener of this.listeners) listener();
  }

  /** Change progress and save it. `change` gets the latest saved progress and returns the new one. */
  async update(change: (progress: Progress) => Progress): Promise<void> {
    await this.load();
    if (!this.db) {
      this.set({ progress: change(this.snapshot.progress) });
      return;
    }
    this.pending++;
    this.set({ saveState: "saving" });
    try {
      const next = await new Promise<Progress>((resolve, reject) => {
        const tx = this.db!.transaction(STORE, "readwrite");
        const store = tx.objectStore(STORE);
        let result: Progress;
        const get = store.get(KEY);
        get.onsuccess = () => {
          result = change(normalise(get.result));
          store.put(result, KEY);
        };
        tx.oncomplete = () => resolve(result);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error ?? new Error("Saving was cancelled"));
      });
      this.pending--;
      this.set({ progress: next, saveState: this.pending ? "saving" : "saved" });
      this.channel?.postMessage("changed");
      void this.askToPersist();
    } catch {
      this.pending--;
      // Keep the change in memory so nothing is lost on screen, and tell the learner to export.
      this.set({ progress: change(this.snapshot.progress), saveState: "memory-only" });
    }
  }

  /** Ask the browser not to clear our storage when space is short. Once, after the first real save. */
  private async askToPersist(): Promise<void> {
    if (this.askedToPersist || !navigator.storage?.persist) return;
    this.askedToPersist = true;
    try {
      this.set({ persisted: await navigator.storage.persist() });
    } catch {
      // Not allowed here; the export reminder covers it.
    }
  }
}

export const progressStore = new ProgressStore();

export function useProgress(): ProgressSnapshot {
  return useSyncExternalStore(progressStore.subscribe, () => progressStore.current);
}
