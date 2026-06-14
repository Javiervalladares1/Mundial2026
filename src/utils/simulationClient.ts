import type { SimulationResult } from "../types";
import { runTournamentSimulationSync, type SimulationInput } from "./monteCarlo";

export interface SimulationHandle {
  promise: Promise<SimulationResult>;
  /** Abort an in-flight run (terminates the worker). */
  cancel: () => void;
}

type WorkerMessage =
  | { type: "progress"; done: number; total: number }
  | { type: "done"; result: SimulationResult };

/**
 * Run the tournament Monte Carlo in a Web Worker so the UI thread stays smooth
 * at any iteration count. Falls back to a deferred main-thread run if Workers
 * are unavailable.
 */
export function runTournamentSimulation(
  input: SimulationInput,
  simulations: number,
  onProgress?: (done: number, total: number) => void,
): SimulationHandle {
  if (typeof Worker === "undefined") {
    let cancelled = false;
    const promise = new Promise<SimulationResult>((resolve, reject) => {
      setTimeout(() => {
        if (cancelled) return reject(new Error("cancelled"));
        resolve(runTournamentSimulationSync(input, simulations, onProgress));
      }, 0);
    });
    return { promise, cancel: () => { cancelled = true; } };
  }

  const worker = new Worker(new URL("./simulation.worker.ts", import.meta.url), {
    type: "module",
  });
  let settled = false;

  const promise = new Promise<SimulationResult>((resolve, reject) => {
    worker.onmessage = (e: MessageEvent<WorkerMessage>) => {
      const msg = e.data;
      if (msg.type === "progress") {
        onProgress?.(msg.done, msg.total);
      } else if (msg.type === "done") {
        settled = true;
        resolve(msg.result);
        worker.terminate();
      }
    };
    worker.onerror = (err) => {
      if (!settled) {
        settled = true;
        reject(err);
      }
      worker.terminate();
    };
    worker.postMessage({ input, simulations });
  });

  return {
    promise,
    cancel: () => {
      if (!settled) {
        settled = true;
        worker.terminate();
      }
    },
  };
}
