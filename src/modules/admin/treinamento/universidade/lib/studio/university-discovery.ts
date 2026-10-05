import { loadUniversity, UNIVERSITY_ID } from './studio-persistence'
import type { AcademyDraft } from './studio-types'

// A new presentation gets its own one-time invitation; saved university data is untouched.
const KEY = 'smartleader:university-discovery:v2'
export function universityDiscoveryVisible() {
  try { return localStorage.getItem(KEY) !== 'dismissed' } catch { return true }
}
export function dismissUniversityDiscovery() {
  try { localStorage.setItem(KEY, 'dismissed') } catch { /* Dismiss for this render even when storage is unavailable. */ }
}
/** Opening or cancelling onboarding must never create/migrate a saved page. */
export function universityWizardDraft(): AcademyDraft {
  const saved = loadUniversity()
  if (saved) return structuredClone(saved)
  const now = new Date().toISOString()
  return { id: UNIVERSITY_ID, name: 'Universidade Corporativa', status: 'draft', createdAt: now, updatedAt: now, config: { components: [], landing: {} } }
}
