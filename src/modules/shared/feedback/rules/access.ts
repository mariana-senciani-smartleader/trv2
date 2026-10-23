import type { ProfileRole } from '../../../../contexts/ProfileContext';

/**
 * Configurações e Emblemas valem pro módulo inteiro e são só do admin · no
 * cabeçalho do Feedback, os dois botões só aparecem pra ele.
 */
export function canManageFeedbackModule(profile: ProfileRole): boolean {
  return profile === 'admin';
}
