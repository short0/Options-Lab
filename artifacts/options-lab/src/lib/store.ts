import { useReducer, useEffect, useCallback } from "react";
import type { StrategyType, TradeInputs } from "./options-math";
import { PRESETS } from "./presets";

export type Mode = "simulated" | "live";
export type ViewMode = "single" | "compare";

export interface LabState {
  presetId: string;
  strategy: StrategyType;
  inputs: TradeInputs;
  mode: Mode;
  viewMode: ViewMode;
  comparePresetId: string;
  notes: string;
}

interface AppState {
  lab: LabState;
  past: LabState[];
  future: LabState[];
}

type Action =
  | { type: "SET_PRESET"; presetId: string }
  | { type: "SET_STRATEGY"; strategy: StrategyType }
  | { type: "SET_INPUTS"; inputs: Partial<TradeInputs> }
  | { type: "SET_MODE"; mode: Mode }
  | { type: "SET_VIEW_MODE"; viewMode: ViewMode }
  | { type: "SET_COMPARE_PRESET"; presetId: string }
  | { type: "SET_NOTES"; notes: string }
  | { type: "UNDO" }
  | { type: "REDO" }
  | { type: "LOAD_SAVED"; state: LabState };

const defaultPreset = PRESETS[0];

const defaultLab: LabState = {
  presetId: defaultPreset.id,
  strategy: defaultPreset.strategy,
  inputs: defaultPreset.inputs,
  mode: "simulated",
  viewMode: "single",
  comparePresetId: PRESETS[1].id,
  notes: "",
};

const initialState: AppState = {
  lab: defaultLab,
  past: [],
  future: [],
};

function pushHistory(past: LabState[], current: LabState): LabState[] {
  return [...past.slice(-19), current];
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "SET_PRESET": {
      const preset = PRESETS.find((p) => p.id === action.presetId);
      if (!preset) return state;
      const next: LabState = {
        ...state.lab,
        presetId: preset.id,
        strategy: preset.strategy,
        inputs: preset.inputs,
      };
      return { lab: next, past: pushHistory(state.past, state.lab), future: [] };
    }
    case "SET_STRATEGY": {
      const next: LabState = { ...state.lab, strategy: action.strategy };
      return { lab: next, past: pushHistory(state.past, state.lab), future: [] };
    }
    case "SET_INPUTS": {
      const next: LabState = { ...state.lab, inputs: { ...state.lab.inputs, ...action.inputs } };
      return { lab: next, past: pushHistory(state.past, state.lab), future: [] };
    }
    case "SET_MODE": {
      const next: LabState = { ...state.lab, mode: action.mode };
      return { lab: next, past: pushHistory(state.past, state.lab), future: [] };
    }
    case "SET_VIEW_MODE": {
      const next: LabState = { ...state.lab, viewMode: action.viewMode };
      return { lab: next, past: pushHistory(state.past, state.lab), future: [] };
    }
    case "SET_COMPARE_PRESET": {
      const next: LabState = { ...state.lab, comparePresetId: action.presetId };
      return { lab: next, past: pushHistory(state.past, state.lab), future: [] };
    }
    case "SET_NOTES": {
      const next: LabState = { ...state.lab, notes: action.notes };
      return { lab: next, past: [], future: [] };
    }
    case "UNDO": {
      if (state.past.length === 0) return state;
      const prev = state.past[state.past.length - 1];
      return {
        lab: prev,
        past: state.past.slice(0, -1),
        future: [state.lab, ...state.future],
      };
    }
    case "REDO": {
      if (state.future.length === 0) return state;
      const next = state.future[0];
      return {
        lab: next,
        past: [...state.past, state.lab],
        future: state.future.slice(1),
      };
    }
    case "LOAD_SAVED": {
      return { lab: action.state, past: [], future: [] };
    }
    default:
      return state;
  }
}

const STORAGE_KEY = "options-lab-state";
const STORAGE_VERSION = "v2";
const VERSION_KEY = "options-lab-version";

export function useLabStore() {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    try {
      const version = localStorage.getItem(VERSION_KEY);
      if (version !== STORAGE_VERSION) {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.setItem(VERSION_KEY, STORAGE_VERSION);
        return;
      }
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as LabState;
        dispatch({ type: "LOAD_SAVED", state: parsed });
      }
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.lab));
    } catch {}
  }, [state.lab]);

  const undo = useCallback(() => dispatch({ type: "UNDO" }), []);
  const redo = useCallback(() => dispatch({ type: "REDO" }), []);
  const canUndo = state.past.length > 0;
  const canRedo = state.future.length > 0;

  const setPreset = useCallback((presetId: string) => dispatch({ type: "SET_PRESET", presetId }), []);
  const setStrategy = useCallback((strategy: StrategyType) => dispatch({ type: "SET_STRATEGY", strategy }), []);
  const setInputs = useCallback((inputs: Partial<TradeInputs>) => dispatch({ type: "SET_INPUTS", inputs }), []);
  const setMode = useCallback((mode: Mode) => dispatch({ type: "SET_MODE", mode }), []);
  const setViewMode = useCallback((viewMode: ViewMode) => dispatch({ type: "SET_VIEW_MODE", viewMode }), []);
  const setComparePreset = useCallback((presetId: string) => dispatch({ type: "SET_COMPARE_PRESET", presetId }), []);
  const setNotes = useCallback((notes: string) => dispatch({ type: "SET_NOTES", notes }), []);

  return {
    lab: state.lab,
    canUndo,
    canRedo,
    undo,
    redo,
    setPreset,
    setStrategy,
    setInputs,
    setMode,
    setViewMode,
    setComparePreset,
    setNotes,
  };
}
