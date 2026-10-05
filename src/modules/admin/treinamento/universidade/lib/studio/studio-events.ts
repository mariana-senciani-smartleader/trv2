import { useSyncExternalStore } from 'react'

export const STUDIO_DATA_EVENT = 'studio-data-change'
export const STUDIO_ACADEMIES_KEY = 'studio-academies'
export const STUDIO_CONTENTS_KEY = 'studio-catalog-contents-v2'
export const STUDIO_TRAILS_KEY = 'studio-catalog-trails'
export const STUDIO_SAVED_AUDIENCES_KEY = 'studio-saved-audiences-v1'

export function notifyStudioDataChange() {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(STUDIO_DATA_EVENT))
}

function subscribe(listener: () => void) {
  window.addEventListener(STUDIO_DATA_EVENT, listener)
  window.addEventListener('storage', listener)
  return () => {
    window.removeEventListener(STUDIO_DATA_EVENT, listener)
    window.removeEventListener('storage', listener)
  }
}

function getSnapshot() {
  if (typeof window === 'undefined') return ''
  try {
    return [STUDIO_ACADEMIES_KEY, STUDIO_CONTENTS_KEY, STUDIO_TRAILS_KEY, STUDIO_SAVED_AUDIENCES_KEY]
      .map((key) => localStorage.getItem(key) ?? '').join('\n')
  } catch { return '' }
}

/** Stable storage snapshot, shared by editors, pickers and preview renderers. */
export function useStudioDataVersion() {
  return useSyncExternalStore(subscribe, getSnapshot, () => '')
}
