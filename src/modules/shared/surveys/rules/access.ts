/**
 * Quem pode abrir "Resultados com comentários".
 *
 * Mesma função na tela (decide o que renderizar) e no store mock (decide se
 * devolve as linhas) · no produto, o backend reimplementa esta função e a aplica
 * de novo no export. Ver PORT.md §6.
 */
import type { ProfileRole } from '../../../../contexts/ProfileContext';
import type { CommentsReportAccess, CommentsReportAccessInput } from '../types';

/** A tela de gestão da pesquisa é de Admin e Gestor · colaborador só responde. */
export function canOpenSurveyAdmin(profile: ProfileRole): boolean {
  return profile === 'admin' || profile === 'leader';
}

/**
 * Quem edita a pesquisa em construção · e, por isso, quem pode pré-visualizá-la
 * (HU do card 86ajbnkmd: "só quem pode editar a pesquisa vê o botão e abre a
 * prévia"). No protótipo é o Admin; o Gestor abre o construtor sem o botão.
 * No produto, a permissão de editar pesquisas do perfil decide.
 */
export function canEditSurvey(profile: ProfileRole): boolean {
  return profile === 'admin';
}

/**
 * O card tem duas leituras pro limiar. O fluxo (passo 2) esconde a aba abaixo do
 * mínimo pra todo mundo, mas a tabela de acesso diz que o Admin acessa
 * "independente de limiar" e o único cenário de limiar (3) é de Gestor.
 * Decisão do Victor em 06/10/2026: o limiar vale só pro Gestor.
 *
 * Também decide a aba Relatórios na tela da pesquisa: o cenário 3 esconde a aba
 * inteira do Gestor abaixo do mínimo, então aba e relatório usam a mesma resposta.
 */
export function resolveCommentsReportAccess(input: CommentsReportAccessInput): CommentsReportAccess {
  if (input.profile === 'admin') return { granted: true };
  if (input.profile !== 'leader') return { granted: false, reason: 'profile' };
  if (!input.teamVisibilityReleased) {
    return { granted: false, reason: 'team-visibility-not-released' };
  }
  if (input.scopeRespondentCount < input.minRespondents) {
    return { granted: false, reason: 'below-min-respondents' };
  }
  return { granted: true };
}
