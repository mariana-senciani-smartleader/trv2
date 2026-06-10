import { useCallback, useMemo, useState, useSyncExternalStore } from 'react';
import {
  type Job,
  type JobContract,
  type JobStatus,
  type JobType,
  JOB_CONTRACT_LABEL,
  JOB_STATUS_LABEL,
  JOB_TYPE_LABEL,
} from '../data/types';
import {
  getJobs,
  subscribeJobs,
  freezeJobs as freezeJobsInStore,
  unfreezeJobs as unfreezeJobsInStore,
  deleteJobs as deleteJobsInStore,
} from '../data/jobsStore';

export interface JobFilters {
  type: JobType[];
  contract: JobContract[];
  status: JobStatus[];
  openedFrom: string;
  openedTo: string;
  closedFrom: string;
  closedTo: string;
}

export const EMPTY_FILTERS: JobFilters = {
  type: [],
  contract: [],
  status: [],
  openedFrom: '',
  openedTo: '',
  closedFrom: '',
  closedTo: '',
};

export type SortColumn =
  | 'title'
  | 'type'
  | 'contract'
  | 'openedAt'
  | 'closedAt'
  | 'applicants'
  | 'status';

export type SortDir = 'asc' | 'desc';

const PAGE_SIZE = 10;

/* Default: vagas mais recentes primeiro · faz sentido pra recrutamento. */
const DEFAULT_SORT_COLUMN: SortColumn = 'openedAt';
const DEFAULT_SORT_DIR: SortDir = 'desc';

function matchesSearch(job: Job, query: string): boolean {
  if (!query) return true;
  const q = query.toLowerCase().trim();
  return (
    job.title.toLowerCase().includes(q) ||
    job.department.toLowerCase().includes(q)
  );
}

function inDateRange(value: string | null, from: string, to: string): boolean {
  if (!value) {
    /* Vagas sem data de fechamento ficam fora quando filtro de fechamento é
       aplicado · semanticamente "não fecha". */
    return !from && !to;
  }
  if (from && value < from) return false;
  if (to && value > to) return false;
  return true;
}

function matchesFilters(job: Job, filters: JobFilters): boolean {
  if (filters.type.length > 0 && !filters.type.includes(job.type)) return false;
  if (filters.contract.length > 0 && !filters.contract.includes(job.contract)) return false;
  if (filters.status.length > 0 && !filters.status.includes(job.status)) return false;
  if (filters.openedFrom || filters.openedTo) {
    if (!inDateRange(job.openedAt, filters.openedFrom, filters.openedTo)) return false;
  }
  if (filters.closedFrom || filters.closedTo) {
    if (!inDateRange(job.closedAt, filters.closedFrom, filters.closedTo)) return false;
  }
  return true;
}

/* Comparador genérico: retorna número usado pelo Array.sort. Null vai SEMPRE
   pro fim (independente da direção) · padrão UX de tabelas DS 4. */
function compareJobs(a: Job, b: Job, column: SortColumn, dir: SortDir): number {
  const sign = dir === 'asc' ? 1 : -1;

  switch (column) {
    case 'title':
      return sign * a.title.localeCompare(b.title, 'pt-BR');
    case 'type':
      return sign * JOB_TYPE_LABEL[a.type].localeCompare(JOB_TYPE_LABEL[b.type], 'pt-BR');
    case 'contract':
      return sign * JOB_CONTRACT_LABEL[a.contract].localeCompare(JOB_CONTRACT_LABEL[b.contract], 'pt-BR');
    case 'openedAt':
      return sign * a.openedAt.localeCompare(b.openedAt);
    case 'closedAt': {
      /* null sempre depois · ignora `sign`. */
      if (a.closedAt == null && b.closedAt == null) return 0;
      if (a.closedAt == null) return 1;
      if (b.closedAt == null) return -1;
      return sign * a.closedAt.localeCompare(b.closedAt);
    }
    case 'applicants':
      return sign * (a.applicants - b.applicants);
    case 'status':
      return sign * JOB_STATUS_LABEL[a.status].localeCompare(JOB_STATUS_LABEL[b.status], 'pt-BR');
    default:
      return 0;
  }
}

export function countActiveFilters(filters: JobFilters): number {
  let count = 0;
  count += filters.type.length;
  count += filters.contract.length;
  count += filters.status.length;
  if (filters.openedFrom || filters.openedTo) count += 1;
  if (filters.closedFrom || filters.closedTo) count += 1;
  return count;
}

export function useJobsFilter() {
  /* Vagas vêm do store de módulo (fonte única) · re-renderiza ao publicar/
     congelar/excluir e persiste entre navegações (criar → voltar pra lista). */
  const jobs = useSyncExternalStore(subscribeJobs, getJobs);
  const [search, setSearchState] = useState('');
  const [filters, setFiltersState] = useState<JobFilters>(EMPTY_FILTERS);
  const [page, setPageState] = useState(1);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [sortBy, setSortByState] = useState<SortColumn>(DEFAULT_SORT_COLUMN);
  const [sortDir, setSortDirState] = useState<SortDir>(DEFAULT_SORT_DIR);

  /* Search + filtros + sort. Cria nova array via slice antes do sort pra não
     mutar `jobs` (que é state). */
  const filteredJobs = useMemo(() => {
    const result = jobs.filter((j) => matchesSearch(j, search) && matchesFilters(j, filters));
    result.sort((a, b) => compareJobs(a, b, sortBy, sortDir));
    return result;
  }, [jobs, search, filters, sortBy, sortDir]);

  const totalFiltered = filteredJobs.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const visibleJobs = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredJobs.slice(start, start + PAGE_SIZE);
  }, [filteredJobs, safePage]);

  const visibleIds = useMemo(() => visibleJobs.map((j) => j.id), [visibleJobs]);

  const allOnPageSelected =
    visibleIds.length > 0 && visibleIds.every((id) => selectedIds.has(id));
  const someOnPageSelected =
    !allOnPageSelected && visibleIds.some((id) => selectedIds.has(id));

  const setSearch = useCallback((value: string) => {
    setSearchState(value);
    setPageState(1);
  }, []);

  const setFilters = useCallback((next: JobFilters | ((prev: JobFilters) => JobFilters)) => {
    setFiltersState((prev) => {
      const computed = typeof next === 'function' ? next(prev) : next;
      return computed;
    });
    setPageState(1);
  }, []);

  const setPage = useCallback((p: number) => {
    setPageState(Math.max(1, Math.min(p, totalPages)));
  }, [totalPages]);

  /* Click no header: se já é a coluna ativa, flip asc↔desc. Se é nova coluna,
     começa em asc (ordem natural pro user). */
  const setSort = useCallback((column: SortColumn) => {
    setSortByState((prev) => {
      if (prev === column) {
        setSortDirState((d) => (d === 'asc' ? 'desc' : 'asc'));
        return prev;
      }
      setSortDirState('asc');
      return column;
    });
    setPageState(1);
  }, []);

  const toggleRow = useCallback((jobId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(jobId)) next.delete(jobId);
      else next.add(jobId);
      return next;
    });
  }, []);

  const toggleAllOnPage = useCallback(() => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      const everyOnPage = visibleIds.every((id) => next.has(id));
      if (everyOnPage) visibleIds.forEach((id) => next.delete(id));
      else visibleIds.forEach((id) => next.add(id));
      return next;
    });
  }, [visibleIds]);

  const selectAllFiltered = useCallback(() => {
    setSelectedIds(new Set(filteredJobs.map((j) => j.id)));
  }, [filteredJobs]);

  const clearSelection = useCallback(() => {
    setSelectedIds(new Set());
  }, []);

  const freezeJobs = useCallback((ids: string[]) => {
    freezeJobsInStore(ids);
  }, []);

  const unfreezeJobs = useCallback((ids: string[]) => {
    unfreezeJobsInStore(ids);
  }, []);

  const deleteJobs = useCallback((ids: string[]) => {
    deleteJobsInStore(ids);
    setSelectedIds((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => next.delete(id));
      return next;
    });
  }, []);

  const clearAllFilters = useCallback(() => {
    setSearchState('');
    setFiltersState(EMPTY_FILTERS);
    setPageState(1);
  }, []);

  return {
    jobs,
    visibleJobs,
    visibleIds,
    totalFiltered,
    totalPages,
    page: safePage,
    pageSize: PAGE_SIZE,
    setPage,
    search,
    setSearch,
    filters,
    setFilters,
    sortBy,
    sortDir,
    setSort,
    selectedIds,
    selectedCount: selectedIds.size,
    allOnPageSelected,
    someOnPageSelected,
    toggleRow,
    toggleAllOnPage,
    selectAllFiltered,
    clearSelection,
    freezeJobs,
    unfreezeJobs,
    deleteJobs,
    clearAllFilters,
    activeFilterCount: countActiveFilters(filters),
  };
}
