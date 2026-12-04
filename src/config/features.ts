/**
 * Chaves de funcionalidade do protótipo.
 *
 * `UNIVERSITY_ENABLED` · Universidade Corporativa (academias, página da
 * universidade, acesso, configurações da universidade). Desligada enquanto o
 * protótipo foca na criação e na realização de curso do Treinamento. O código
 * continua no projeto · voltar pra `true` restaura menu, abas e telas.
 */
export const UNIVERSITY_ENABLED = false;

/**
 * `TRAINING_DEMO_LOCK` · foco do teste do protótipo. Admin e colaborador só
 * navegam por Treinamento > Conteúdos · o resto do menu e das abas fica
 * visível porém apagado (cursor de bloqueio). No colaborador, Trilhas e
 * Relatórios saem do menu. Desligar volta tudo ao normal.
 */
export const TRAINING_DEMO_LOCK = true;

/** Abas do admin de Treinamento · só Conteúdos > Conteúdos fica ativa. */
export function isTrainingTabLocked(tab: string, sub?: string): boolean {
  if (!TRAINING_DEMO_LOCK) return false;
  return !(tab === 'conteudos' && (sub === undefined || sub === 'conteudos'));
}
