/**
 * Dedicated Web Worker that runs the full-tournament Monte Carlo off the main
 * thread. This keeps the UI responsive even for one-million-iteration runs.
 */
import { runTournamentSimulationSync, type SimulationInput } from "./monteCarlo";

interface WorkerScope {
  onmessage: ((e: MessageEvent) => void) | null;
  postMessage: (message: unknown) => void;
}

const ctx = self as unknown as WorkerScope;

ctx.onmessage = (e: MessageEvent<{ input: SimulationInput; simulations: number }>) => {
  const { input, simulations } = e.data;
  const result = runTournamentSimulationSync(input, simulations, (done, total) => {
    ctx.postMessage({ type: "progress", done, total });
  });
  ctx.postMessage({ type: "done", result });
};
