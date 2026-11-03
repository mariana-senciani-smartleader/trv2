import type { Education } from '../types';

/**
 * As 14 escolaridades padrão de todo cliente, na ordem do Setup (do nível mais
 * alto pro mais baixo). Essa ordem é a da lista quando nenhuma coluna está
 * ordenada · as criadas pelo admin entram no fim.
 */
export const EDUCATION_SEED: Education[] = [
  { id: 'edu-01', name: 'Doutorado completo', archivedAt: null },
  { id: 'edu-02', name: 'Doutorado cursando', archivedAt: null },
  { id: 'edu-03', name: 'Doutorado incompleto', archivedAt: null },
  { id: 'edu-04', name: 'Mestrado completo', archivedAt: null },
  { id: 'edu-05', name: 'Mestrado cursando', archivedAt: null },
  { id: 'edu-06', name: 'Mestrado incompleto', archivedAt: null },
  { id: 'edu-07', name: 'Pós-graduação completo', archivedAt: null },
  { id: 'edu-08', name: 'Pós-graduação cursando', archivedAt: null },
  { id: 'edu-09', name: 'Pós-graduação incompleto', archivedAt: null },
  { id: 'edu-10', name: 'Superior completo', archivedAt: null },
  { id: 'edu-11', name: 'Superior cursando', archivedAt: null },
  { id: 'edu-12', name: 'Superior incompleto', archivedAt: null },
  { id: 'edu-13', name: 'Ensino médio', archivedAt: null },
  { id: 'edu-14', name: 'Ensino fundamental', archivedAt: null },
];
