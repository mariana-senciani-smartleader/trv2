import type { UndoState } from "./studio-types"

export function createUndoState<T>(initial: T): UndoState<T> {
  return { past: [], present: JSON.parse(JSON.stringify(initial)), future: [] }
}

export function pushState<T>(state: UndoState<T>, newPresent: T): UndoState<T> {
  return {
    past: [...state.past, JSON.parse(JSON.stringify(state.present))].slice(-50),
    present: JSON.parse(JSON.stringify(newPresent)),
    future: [],
  }
}

export function undo<T>(state: UndoState<T>): UndoState<T> {
  if (state.past.length === 0) return state
  const previous = state.past[state.past.length - 1]
  return {
    past: state.past.slice(0, -1),
    present: previous,
    future: [JSON.parse(JSON.stringify(state.present)), ...state.future],
  }
}

export function redo<T>(state: UndoState<T>): UndoState<T> {
  if (state.future.length === 0) return state
  const next = state.future[0]
  return {
    past: [...state.past, JSON.parse(JSON.stringify(state.present))],
    present: next,
    future: state.future.slice(1),
  }
}

export function canUndo<T>(state: UndoState<T>): boolean {
  return state.past.length > 0
}

export function canRedo<T>(state: UndoState<T>): boolean {
  return state.future.length > 0
}
