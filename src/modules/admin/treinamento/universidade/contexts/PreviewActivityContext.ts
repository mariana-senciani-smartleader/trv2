import { createContext } from 'react'

export interface PreviewActivityValue {
  personName: string
  progressFor: (id: string) => number
}

export const PreviewActivityContext = createContext<PreviewActivityValue | null>(null)
