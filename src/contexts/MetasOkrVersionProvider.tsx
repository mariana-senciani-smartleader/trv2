import { type ReactNode } from 'react';
import { MetasOkrVersionContext } from './MetasOkrVersionContext';

/**
 * Projetos é o projeto da V7 · a versão fica FIXA em 'v7' (seletor removido).
 * As versões anteriores (v1-v6) vivem no snapshot arquivado, não aqui.
 * `setVersion` é no-op de propósito · mantém a API do contexto pros consumidores.
 */
export function MetasOkrVersionProvider({ children }: { children: ReactNode }) {
  return (
    <MetasOkrVersionContext.Provider value={{ version: 'v7', setVersion: () => {} }}>
      {children}
    </MetasOkrVersionContext.Provider>
  );
}
