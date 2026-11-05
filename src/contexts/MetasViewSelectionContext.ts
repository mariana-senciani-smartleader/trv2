import { createContext } from 'react';

/**
 * Sub-escolha de ponto de vista DENTRO do módulo de OKR.
 *
 * O protótipo não tem identidade: o perfil global do Nutshell (admin/leader/
 * collaborator) diz o repertório de telas, mas não diz *quem* está olhando. Quando
 * um mesmo perfil global corresponde a mais de um recorte de dado, o módulo oferece
 * um seletor no topo e fixa uma persona para cada opção (ver `VIEW_PERSONA` em
 * `logic/visibility.ts`).
 *
 * São dois eixos, um por perfil global · nunca aparecem juntos:
 * - Líder → 'org' (responsável por um OKR de Org) ou 'team' (por um OKR de Time).
 * - Admin → 'account' (Administrador da conta) ou 'unit' (Administrador comum, que
 *   administra só a própria unidade).
 *
 * ⚠️ **Na produção, "Administrador comum" é um PERFIL de verdade, não um ponto de
 * vista.** Aqui ele é seletor pelo mesmo motivo do líder: sem identidade, não há
 * como derivar a unidade de quem entrou. Quem implementar cria o perfil para valer
 * e resolve a unidade pelo usuário autenticado · o seletor some.
 */
export type MetasLeaderView = 'org' | 'team';
export type MetasAdminView = 'account' | 'unit';

export interface MetasViewSelectionContextValue {
  leaderView: MetasLeaderView;
  setLeaderView: (v: MetasLeaderView) => void;
  adminView: MetasAdminView;
  setAdminView: (v: MetasAdminView) => void;
}

export const MetasViewSelectionContext = createContext<MetasViewSelectionContextValue>({
  leaderView: 'org',
  setLeaderView: () => {},
  adminView: 'account',
  setAdminView: () => {},
});
