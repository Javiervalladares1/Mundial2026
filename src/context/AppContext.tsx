import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type {
  ModelWeights,
  Prediction,
  RealResult,
  SimulationResult,
  TeamOverrides,
} from "../types";
import { TEAMS, TEAMS_BY_ID } from "../data/teams";
import { FIXTURES } from "../data/fixtures";
import { VENUES, VENUES_BY_ID } from "../data/venues";
import { DEFAULT_WEIGHTS } from "../data/modelWeights";
import { predictFixture } from "../utils/predictionModel";
import { runTournamentSimulation, type SimulationHandle } from "../utils/simulationClient";
import { OFFICIAL_RESULTS, OFFICIAL_RESULTS_VERSION } from "../data/groupStageResults";
import {
  ALL_KNOCKOUT_MATCHES,
  KNOCKOUT_DATA_VERSION,
  KNOCKOUT_RESULTS,
  QUARTERFINALS,
} from "../data/knockoutStage";
import {
  loadOfficialSeedVersion,
  loadOverrides,
  loadRealResults,
  loadSimulation,
  loadSimulationCount,
  loadWeights,
  saveOfficialSeedVersion,
  saveOverrides,
  saveRealResults,
  saveSimulation,
  saveSimulationCount,
  saveWeights,
} from "../utils/storage";

export const SIMULATION_RUNS = 10_000;

/**
 * Real results for first render: hydrate from storage, then auto-seed any
 * official scores this browser hasn't seen yet. Non-destructive — only fills
 * fixtures with no existing entry, so manual edits and clears are preserved.
 * Runs before the first render so the simulation's config key is correct.
 */
function loadInitialRealResults(): Record<string, RealResult> {
  const stored = loadRealResults();
  if (loadOfficialSeedVersion() >= OFFICIAL_RESULTS_VERSION) return stored;

  const now = new Date().toISOString();
  const next = { ...stored };
  for (const r of OFFICIAL_RESULTS) {
    if (!next[r.fixtureId]) {
      next[r.fixtureId] = {
        fixtureId: r.fixtureId,
        realHomeGoals: r.homeGoals,
        realAwayGoals: r.awayGoals,
        resultEnteredDate: now,
      };
    }
  }
  saveRealResults(next);
  saveOfficialSeedVersion(OFFICIAL_RESULTS_VERSION);
  return next;
}

/** Selectable iteration counts for the tournament Monte Carlo. */
export const SIMULATION_COUNT_OPTIONS = [10_000, 100_000, 500_000, 1_000_000] as const;

const DEFAULT_SIMULATION_COUNT = 100_000;

interface AppContextValue {
  weights: ModelWeights;
  setWeights: (w: ModelWeights) => void;
  resetWeights: () => void;
  realResults: Record<string, RealResult>;
  setRealResult: (fixtureId: string, home: number, away: number) => void;
  clearRealResult: (fixtureId: string) => void;
  /** Bulk-load the verified matchday-1 scores. */
  importOfficialResults: () => void;
  overrides: Record<string, TeamOverrides>;
  setTeamOverride: (teamId: string, override: TeamOverrides) => void;
  predictions: Record<string, Prediction>;
  simulation: SimulationResult | null;
  simulationStale: boolean;
  /** null when idle, otherwise 0-100 progress. */
  simulationProgress: number | null;
  /** Iterations the next run will perform. */
  simulationCount: number;
  setSimulationCount: (count: number) => void;
  runSimulation: () => void;
  cancelSimulation: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function configKeyOf(
  weights: ModelWeights,
  realResults: Record<string, RealResult>,
  overrides: Record<string, TeamOverrides>,
): string {
  const results = Object.values(realResults)
    .map((r) => `${r.fixtureId}:${r.realHomeGoals}-${r.realAwayGoals}`)
    .sort()
    .join(",");
  return JSON.stringify({ weights, results, overrides, knockout: KNOCKOUT_DATA_VERSION });
}

/** Group fixtures plus played knockout games: rest/travel/extra-time context. */
const MATCH_HISTORY = [...FIXTURES, ...KNOCKOUT_RESULTS];

export function AppProvider({ children }: { children: ReactNode }) {
  const [weights, setWeightsState] = useState<ModelWeights>(loadWeights);
  const [realResults, setRealResults] = useState<Record<string, RealResult>>(loadInitialRealResults);
  const [overrides, setOverrides] = useState<Record<string, TeamOverrides>>(loadOverrides);
  const [simulation, setSimulation] = useState<SimulationResult | null>(loadSimulation);
  const [simulationProgress, setSimulationProgress] = useState<number | null>(null);
  const [simulationCount, setSimulationCountState] = useState<number>(() =>
    loadSimulationCount(DEFAULT_SIMULATION_COUNT),
  );
  const runningRef = useRef(false);
  const handleRef = useRef<SimulationHandle | null>(null);

  const predictions = useMemo(() => {
    const map: Record<string, Prediction> = {};
    // Group fixtures and every knockout match (played + upcoming) get a
    // prediction with real venue, rest, travel and extra-time context.
    for (const match of [...FIXTURES, ...ALL_KNOCKOUT_MATCHES]) {
      map[match.id] = predictFixture(
        match, TEAMS_BY_ID, VENUES_BY_ID, MATCH_HISTORY, weights, overrides,
      );
    }
    return map;
  }, [weights, overrides]);

  const configKey = useMemo(
    () => configKeyOf(weights, realResults, overrides),
    [weights, realResults, overrides],
  );

  const simulationStale = simulation === null || simulation.configKey !== configKey;

  const runSimulation = useCallback(() => {
    // Cancel any in-flight run so a new request always wins.
    handleRef.current?.cancel();
    runningRef.current = true;
    setSimulationProgress(0);
    const handle = runTournamentSimulation(
      {
        fixtures: FIXTURES,
        teams: TEAMS,
        teamsById: TEAMS_BY_ID,
        venues: VENUES,
        weights,
        overrides,
        realResults,
        predictions,
        configKey,
        liveKnockout: { results: KNOCKOUT_RESULTS, quarterfinals: QUARTERFINALS },
      },
      simulationCount,
      (done, total) => setSimulationProgress(Math.round((done / total) * 100)),
    );
    handleRef.current = handle;
    handle.promise
      .then((result) => {
        if (handleRef.current !== handle) return; // superseded by a newer run
        setSimulation(result);
        saveSimulation(result);
        setSimulationProgress(null);
        runningRef.current = false;
        handleRef.current = null;
      })
      .catch(() => {
        if (handleRef.current === handle) {
          setSimulationProgress(null);
          runningRef.current = false;
          handleRef.current = null;
        }
      });
  }, [weights, overrides, realResults, predictions, configKey, simulationCount]);

  const cancelSimulation = useCallback(() => {
    handleRef.current?.cancel();
    handleRef.current = null;
    runningRef.current = false;
    setSimulationProgress(null);
  }, []);

  const setSimulationCount = useCallback((count: number) => {
    setSimulationCountState(count);
    saveSimulationCount(count);
  }, []);

  // Run the first simulation automatically when none is cached.
  useEffect(() => {
    if (simulation === null && !runningRef.current) {
      runSimulation();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setWeights = useCallback((w: ModelWeights) => {
    setWeightsState(w);
    saveWeights(w);
  }, []);

  const resetWeights = useCallback(() => {
    setWeightsState(DEFAULT_WEIGHTS);
    saveWeights(DEFAULT_WEIGHTS);
  }, []);

  const setRealResult = useCallback((fixtureId: string, home: number, away: number) => {
    setRealResults((prev) => {
      const next = {
        ...prev,
        [fixtureId]: {
          fixtureId,
          realHomeGoals: home,
          realAwayGoals: away,
          resultEnteredDate: new Date().toISOString(),
        },
      };
      saveRealResults(next);
      return next;
    });
  }, []);

  const clearRealResult = useCallback((fixtureId: string) => {
    setRealResults((prev) => {
      const next = { ...prev };
      delete next[fixtureId];
      saveRealResults(next);
      return next;
    });
  }, []);

  const importOfficialResults = useCallback(() => {
    setRealResults((prev) => {
      const now = new Date().toISOString();
      const next = { ...prev };
      for (const r of OFFICIAL_RESULTS) {
        next[r.fixtureId] = {
          fixtureId: r.fixtureId,
          realHomeGoals: r.homeGoals,
          realAwayGoals: r.awayGoals,
          resultEnteredDate: now,
        };
      }
      saveRealResults(next);
      return next;
    });
  }, []);

  const setTeamOverride = useCallback((teamId: string, override: TeamOverrides) => {
    setOverrides((prev) => {
      const next = { ...prev, [teamId]: override };
      saveOverrides(next);
      return next;
    });
  }, []);

  const value: AppContextValue = {
    weights,
    setWeights,
    resetWeights,
    realResults,
    setRealResult,
    clearRealResult,
    importOfficialResults,
    overrides,
    setTeamOverride,
    predictions,
    simulation,
    simulationStale,
    simulationProgress,
    simulationCount,
    setSimulationCount,
    runSimulation,
    cancelSimulation,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
