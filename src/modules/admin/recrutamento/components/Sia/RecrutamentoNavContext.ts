import { createContext } from 'react';
import type { Job } from '../../data/types';

/* Navegação interna do módulo de recrutamento · compartilhada entre o
   RecrutamentoRouter (que renderiza as views) e o SiaVagaActions (renderizado
   lá dentro do welcome da SIA, fora da árvore do router). O contexto desacopla
   o `goToCreate`/`goToList`/`goToEdit` da ordem dos providers · split obrigatório
   Context.ts + hook (ver .nutshell/conventions/contexts.md). */
export type RecrutamentoView = 'list' | 'create' | 'edit' | 'acompanhar';

export interface RecrutamentoNav {
  view: RecrutamentoView;
  /** Vaga sendo editada (view === 'edit') · null fora da edição. */
  editingJob: Job | null;
  /** Vaga sendo acompanhada (view === 'acompanhar') · null fora. */
  trackingJob: Job | null;
  goToCreate: () => void;
  goToEdit: (job: Job) => void;
  goToTrack: (job: Job) => void;
  goToList: () => void;
}

export const RecrutamentoNavContext = createContext<RecrutamentoNav | null>(null);
