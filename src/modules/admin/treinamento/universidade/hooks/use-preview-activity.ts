import { useContext } from 'react'
import { PreviewActivityContext } from '../contexts/PreviewActivityContext'

export function usePreviewActivity() { return useContext(PreviewActivityContext) }
