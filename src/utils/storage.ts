import type {
  ModelWeights,
  RealResult,
  SimulationResult,
  TeamOverrides,
} from "../types";
import { DEFAULT_WEIGHTS } from "../data/modelWeights";

const KEYS = {
  weights: "wc26:weights",
  realResults: "wc26:realResults",
  overrides: "wc26:teamOverrides",
  simulation: "wc26:simulation",
  simulationCount: "wc26:simulationCount",
  officialSeedVersion: "wc26:officialSeedVersion",
} as const;

function load<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function save(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or unavailable; the app keeps working in memory.
  }
}

export function loadWeights(): ModelWeights {
  const stored = load<Partial<ModelWeights>>(KEYS.weights);
  return { ...DEFAULT_WEIGHTS, ...stored };
}

export function saveWeights(weights: ModelWeights): void {
  save(KEYS.weights, weights);
}

export function loadRealResults(): Record<string, RealResult> {
  return load<Record<string, RealResult>>(KEYS.realResults) ?? {};
}

export function saveRealResults(results: Record<string, RealResult>): void {
  save(KEYS.realResults, results);
}

export function loadOverrides(): Record<string, TeamOverrides> {
  return load<Record<string, TeamOverrides>>(KEYS.overrides) ?? {};
}

export function saveOverrides(overrides: Record<string, TeamOverrides>): void {
  save(KEYS.overrides, overrides);
}

export function loadSimulation(): SimulationResult | null {
  return load<SimulationResult>(KEYS.simulation);
}

export function saveSimulation(result: SimulationResult): void {
  save(KEYS.simulation, result);
}

export function loadSimulationCount(fallback: number): number {
  const stored = load<number>(KEYS.simulationCount);
  return typeof stored === "number" && stored > 0 ? stored : fallback;
}

export function saveSimulationCount(count: number): void {
  save(KEYS.simulationCount, count);
}

/** Version of the official results already auto-seeded into this browser (0 = none). */
export function loadOfficialSeedVersion(): number {
  return load<number>(KEYS.officialSeedVersion) ?? 0;
}

export function saveOfficialSeedVersion(version: number): void {
  save(KEYS.officialSeedVersion, version);
}
