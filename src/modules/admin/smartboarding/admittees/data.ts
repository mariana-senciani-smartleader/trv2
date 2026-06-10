import type {
  Admittee,
  InviteStatus,
  OnboardingProcess,
} from '../../../shared/onboarding/types';

/* Seeds de cargos e áreas comuns (BR) · base do combobox de Cargo/Área. As
   opções reais são essa seed unida aos valores já usados em outras admissões
   (ver AdmitteeEditorModal). Quando o backend tiver registry próprio (Fase 4),
   troca-se a fonte. Combobox é creatable · o RH pode digitar um novo. */
export const SEED_CARGOS: ReadonlyArray<string> = [
  'Vendedor',
  'SDR',
  'Analista',
  'Assistente',
  'Especialista',
  'Coordenador',
  'Gerente',
  'Diretor',
  'Estagiário',
  'Aprendiz',
];

export const SEED_AREAS: ReadonlyArray<string> = [
  'Comercial',
  'Marketing',
  'Produto',
  'Tecnologia',
  'Financeiro',
  'Recursos Humanos',
  'Operações',
  'Customer Success',
  'Jurídico',
  'Administrativo',
];

/* Une seed + valores já usados (dedup, case-insensitive, ordenado). */
export function mergeOptions(
  seed: ReadonlyArray<string>,
  used: ReadonlyArray<string>,
): string[] {
  const map = new Map<string, string>();
  for (const v of [...seed, ...used]) {
    const key = v.trim().toLowerCase();
    if (key && !map.has(key)) map.set(key, v.trim());
  }
  return Array.from(map.values()).sort((a, b) => a.localeCompare(b, 'pt-BR'));
}

/* Labels e ordem canônica dos status · ordem = fluxo natural do convite. */
export const STATUS_LABELS: Record<InviteStatus, string> = {
  aguardando: 'Aguardando',
  'em-andamento': 'Em andamento',
  concluido: 'Concluído',
  cancelado: 'Cancelado',
};

export const STATUS_IDS = Object.keys(STATUS_LABELS) as InviteStatus[];

/* Cores por status · alinhadas aos tokens semânticos do DS (sem hardcode).
   `dot` é a cor do ponto/realce; o badge usa color-mix no CSS. */
export const STATUS_COLOR_VAR: Record<InviteStatus, string> = {
  aguardando: 'var(--sl-text-tertiary)',
  'em-andamento': 'var(--sl-brand-500)',
  concluido: 'var(--sl-fg-success-primary, #17b26a)',
  cancelado: 'var(--sl-fg-error-primary, #f04438)',
};

export function fullName(a: Admittee): string {
  return `${a.firstName} ${a.lastName}`.trim();
}

export function initialsOf(a: Admittee): string {
  const f = a.firstName.trim()[0] ?? '';
  const l = a.lastName.trim()[0] ?? '';
  return `${f}${l}`.toUpperCase() || '?';
}

/* Resolve o processo aplicável a um admitido. Explícito (processId) vence.
   Senão, casa por role + contractType (AND), preferindo o match mais
   específico (com role explícito sobre o universal '*'). Só considera
   processos habilitados. Retorna undefined se nada casa. */
export function resolveProcess(
  admittee: Admittee,
  processes: OnboardingProcess[],
): OnboardingProcess | undefined {
  if (admittee.processId) {
    const explicit = processes.find((p) => p.id === admittee.processId);
    if (explicit) return explicit;
  }

  const matches = processes.filter((p) => {
    if (!p.enabled) return false;
    const roleOk =
      p.assignedRoles.includes('*') || p.assignedRoles.includes(admittee.role);
    const contractOk =
      !p.assignedContractTypes ||
      p.assignedContractTypes.length === 0 ||
      (admittee.contractType != null &&
        p.assignedContractTypes.includes(admittee.contractType));
    return roleOk && contractOk;
  });

  if (matches.length === 0) return undefined;

  /* Mais específico primeiro · role explícito vence universal, e restrição
     por contrato vence sem restrição. */
  const score = (p: OnboardingProcess) =>
    (p.assignedRoles.includes('*') ? 0 : 2) +
    (p.assignedContractTypes && p.assignedContractTypes.length > 0 ? 1 : 0);
  return [...matches].sort((a, b) => score(b) - score(a))[0];
}

/* CPF mascarado pra exibição · 000.***.***-00 (preserva começo e fim, oculta
   o miolo). Aceita string só com dígitos ou já formatada. */
export function maskDocument(doc: string): string {
  const digits = doc.replace(/\D/g, '');
  if (digits.length !== 11) return doc;
  return `${digits.slice(0, 3)}.***.***-${digits.slice(9)}`;
}

/* Link de convite montado a partir do hash · usado no copiar-link. */
export function inviteLink(hash: string): string {
  const origin =
    typeof window !== 'undefined' ? window.location.origin : '';
  return `${origin}/onboarding?invite=${hash}`;
}
