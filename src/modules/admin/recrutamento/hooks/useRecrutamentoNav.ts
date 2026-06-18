import { useContext } from 'react';
import {
  RecrutamentoNavContext,
  type RecrutamentoNav,
} from '../components/Sia/RecrutamentoNavContext';

export function useRecrutamentoNav(): RecrutamentoNav {
  const ctx = useContext(RecrutamentoNavContext);
  if (!ctx) {
    throw new Error(
      'useRecrutamentoNav deve ser usado dentro de RecrutamentoNavContext.Provider',
    );
  }
  return ctx;
}
