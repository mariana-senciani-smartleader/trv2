import type { PageConfig, UndoState } from "./studio-types"

export function createUndoState(initial: PageConfig): UndoState {
  return { past: [], present: JSON.parse(JSON.stringify(initial)), future: [] }
}

export function pushState(state: UndoState, newPresent: PageConfig): UndoState {
  return {
    past: [...state.past, JSON.parse(JSON.stringify(state.present))].slice(-50),
    present: JSON.parse(JSON.stringify(newPresent)),
    future: [],
  }
}

export function undo(state: UndoState): UndoState {
  if (state.past.length === 0) return state
  const previous = state.past[state.past.length - 1]
  return {
    past: state.past.slice(0, -1),
    present: previous,
    future: [JSON.parse(JSON.stringify(state.present)), ...state.future],
  }
}

export function redo(state: UndoState): UndoState {
  if (state.future.length === 0) return state
  const next = state.future[0]
  return {
    past: [...state.past, JSON.parse(JSON.stringify(state.present))],
    present: next,
    future: state.future.slice(1),
  }
}

export function canUndo(state: UndoState): boolean {
  return state.past.length > 0
}

export function canRedo(state: UndoState): boolean {
  return state.future.length > 0
}
