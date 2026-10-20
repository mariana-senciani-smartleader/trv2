import { pathForSub } from '../../../config/navigation/routes';

/** Validação das indicações da avaliação · fica em Desempenho > Avaliações. */
export function indicationsValidationPath(evaluationId: string): string {
  return `${pathForSub('desempenho', 'avaliacoes')}/${evaluationId}/indications`;
}
