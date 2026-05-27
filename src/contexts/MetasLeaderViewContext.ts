import { createContext } from 'react';

/**
 * Quando o perfil global do Nutshell é "Líder", o módulo Metas oferece um
 * sub-seletor (ao lado do de Versão) pra escolher entre os dois tipos de líder:
 * - 'org': Líder responsável por um OKR de Org (vê tudo abaixo do seu OKR de Org).
 * - 'team': Líder responsável por um OKR de Time (vê tudo abaixo do seu OKR de Time).
 */
export type MetasLeaderView = 'org' | 'team';

export interface MetasLeaderViewContextValue {
  leaderView: MetasLeaderView;
  setLeaderView: (v: MetasLeaderView) => void;
}

export const MetasLeaderViewContext = createContext<MetasLeaderViewContextValue>({
  leaderView: 'org',
  setLeaderView: () => {},
});
