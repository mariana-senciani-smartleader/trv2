import { mockJobs } from './mockJobs';
import type { Job, JobStatus } from './types';

/* Store mutável de vagas · fonte ÚNICA da listagem (consumida via
   useSyncExternalStore no useJobsFilter). Seed dos mockJobs no load · publicar
   uma vaga (addJob), congelar e excluir mutam aqui e a listagem re-renderiza,
   persistindo entre navegações (criar → voltar pra lista). Mock de sessão ·
   reseta no reload (sem backend). */

let jobs: Job[] = [...mockJobs];
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

/* useSyncExternalStore · subscribe + getSnapshot. getJobs retorna a MESMA
   referência entre mutações (cada mutator troca o array inteiro) · snapshot
   estável, sem loop de render. */
export function subscribeJobs(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getJobs(): Job[] {
  return jobs;
}

/* Publica uma vaga nova · entra no topo da lista. */
export function addJob(job: Job): void {
  jobs = [job, ...jobs];
  emit();
}

/* Congela as vagas dos ids · status → 'congelada'. */
export function freezeJobs(ids: string[]): void {
  const idSet = new Set(ids);
  jobs = jobs.map((j) =>
    idSet.has(j.id) ? { ...j, status: 'congelada' as JobStatus } : j,
  );
  emit();
}

/* Descongela as vagas dos ids · status → 'ativa' (status anterior não é
   guardado · 'ativa' é o default sensato pra uma vaga reativada). */
export function unfreezeJobs(ids: string[]): void {
  const idSet = new Set(ids);
  jobs = jobs.map((j) =>
    idSet.has(j.id) ? { ...j, status: 'ativa' as JobStatus } : j,
  );
  emit();
}

/* Remove as vagas dos ids. */
export function deleteJobs(ids: string[]): void {
  const idSet = new Set(ids);
  jobs = jobs.filter((j) => !idSet.has(j.id));
  emit();
}
