import { useContext } from 'react';
import { MetasContext } from '../contexts/MetasContext';

export function useMetas() {
  const ctx = useContext(MetasContext);
  if (!ctx) {
    throw new Error('useMetas deve ser usado dentro de MetasProvider');
  }
  return ctx;
}
