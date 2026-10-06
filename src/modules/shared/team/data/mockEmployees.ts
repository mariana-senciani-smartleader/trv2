/**
 * Colaboradores da tela de Equipe · mock do protótipo.
 *
 * Os números existem pra exercitar os estados do card, não pra bater com
 * nenhuma base: tem gente zerada (o caso mais comum na tela legada, e o que
 * pinta os medidores de vermelho), gente no meio e gente no verde.
 */

export interface EmployeeProgress {
  done: number;
  total: number;
}

export interface EmployeeFeedbackCounts {
  /** Feedback de Melhoria. */
  improvement: number;
  /** Feedback Favorável. */
  favorable: number;
  /** Feedback Especial. */
  special: number;
  /** Avaliação Expressa · nota, não contagem (por isso sai com 2 decimais). */
  express: number;
}

export interface Employee {
  id: string;
  name: string;
  role: string;
  area: string;
  /** Foto · sem ela o card cai nas iniciais com cor de fundo. */
  avatarUrl?: string;
  avatarColor?: string;
  points: number;
  /** Nota geral de 0 a 5 · alimenta as estrelas. */
  score: number;
  /** Percentuais dos três medidores. */
  goals: number;
  competencies: number;
  average: number;
  pdi: EmployeeProgress;
  training: EmployeeProgress;
  feedback: EmployeeFeedbackCounts;
}

/** Quantos colaboradores a empresa tem · o grid mostra a primeira página. */
export const EMPLOYEE_TOTAL = 175;

export const EMPLOYEES: readonly Employee[] = [
  {
    id: 'emp-01',
    name: 'A Dell',
    role: 'Administrador',
    area: 'Customer Success',
    avatarUrl: '/assets/avatars/amelie-laurent.jpg',
    points: 10,
    score: 0,
    goals: 0,
    competencies: 0,
    average: 0,
    pdi: { done: 1, total: 10 },
    training: { done: 10, total: 80 },
    feedback: { improvement: 2, favorable: 3, special: 0, express: 6.14 },
  },
  {
    id: 'emp-02',
    name: 'Aline Araújo',
    role: 'Supervisora Gente e Gestão',
    area: 'Central de Atendimento',
    avatarUrl: '/assets/avatars/aysha-becker.jpg',
    points: 0,
    score: 0,
    goals: 0,
    competencies: 0,
    average: 0,
    pdi: { done: 0, total: 0 },
    training: { done: 0, total: 54 },
    feedback: { improvement: 0, favorable: 0, special: 0, express: 0 },
  },
  {
    id: 'emp-03',
    name: 'Amanda Teste',
    role: 'Advogada',
    area: 'Administração',
    avatarColor: 'var(--sl-success-500)',
    points: 0,
    score: 0,
    goals: 0,
    competencies: 0,
    average: 0,
    pdi: { done: 0, total: 0 },
    training: { done: 0, total: 79 },
    feedback: { improvement: 0, favorable: 0, special: 0, express: 0 },
  },
  {
    id: 'emp-04',
    name: 'Amanda Vieira',
    role: 'Advogada',
    area: 'Administração',
    avatarColor: 'var(--sl-success-500)',
    points: 0,
    score: 0,
    goals: 0,
    competencies: 0,
    average: 0,
    pdi: { done: 0, total: 0 },
    training: { done: 0, total: 84 },
    feedback: { improvement: 0, favorable: 0, special: 0, express: 67.5 },
  },
  {
    id: 'emp-05',
    name: 'Ana Beltrão',
    role: 'Analista Financeiro Pleno',
    area: 'Financeiro',
    avatarUrl: '/assets/profiles/profile-collab-ana.png',
    points: 240,
    score: 4.3,
    goals: 86.4,
    competencies: 91.2,
    average: 88.8,
    pdi: { done: 6, total: 8 },
    training: { done: 41, total: 54 },
    feedback: { improvement: 3, favorable: 12, special: 4, express: 9.1 },
  },
  {
    id: 'emp-06',
    name: 'André Lane',
    role: 'Coordenador Comercial',
    area: 'Vendas',
    avatarUrl: '/assets/avatars/andi-lane.jpg',
    points: 128,
    score: 3.6,
    goals: 72.5,
    competencies: 64,
    average: 68.2,
    pdi: { done: 3, total: 6 },
    training: { done: 22, total: 60 },
    feedback: { improvement: 5, favorable: 8, special: 1, express: 7.4 },
  },
  {
    id: 'emp-07',
    name: 'Anita Cruz',
    role: 'Analista de Marketing Sênior',
    area: 'Marketing',
    avatarUrl: '/assets/avatars/anita-cruz.jpg',
    points: 76,
    score: 2.8,
    goals: 48.3,
    competencies: 55.7,
    average: 52,
    pdi: { done: 2, total: 9 },
    training: { done: 14, total: 72 },
    feedback: { improvement: 6, favorable: 4, special: 0, express: 5.2 },
  },
  {
    id: 'emp-08',
    name: 'Archie Young',
    role: 'Assistente de Suporte',
    area: 'Customer Success',
    avatarUrl: '/assets/avatars/archie-young.jpg',
    points: 32,
    score: 1.4,
    goals: 21,
    competencies: 33.5,
    average: 27.2,
    pdi: { done: 1, total: 12 },
    training: { done: 5, total: 66 },
    feedback: { improvement: 9, favorable: 2, special: 0, express: 3.8 },
  },
  {
    id: 'emp-09',
    name: 'Ava Wright',
    role: 'Gerente de Produto',
    area: 'Produto',
    avatarUrl: '/assets/avatars/ava-wright.jpg',
    points: 310,
    score: 4.8,
    goals: 94.1,
    competencies: 96.5,
    average: 95.3,
    pdi: { done: 9, total: 9 },
    training: { done: 58, total: 58 },
    feedback: { improvement: 1, favorable: 21, special: 7, express: 9.6 },
  },
  {
    id: 'emp-10',
    name: 'Brianna Ware',
    role: 'Analista de RH Júnior',
    area: 'Gente e Gestão',
    avatarUrl: '/assets/avatars/brianna-ware.jpg',
    points: 54,
    score: 2.1,
    goals: 35.8,
    competencies: 42,
    average: 38.9,
    pdi: { done: 2, total: 7 },
    training: { done: 11, total: 48 },
    feedback: { improvement: 4, favorable: 5, special: 1, express: 4.5 },
  },
  {
    id: 'emp-11',
    name: 'Elijah Johnson',
    role: 'Engenheiro de Dados',
    area: 'Tecnologia',
    avatarUrl: '/assets/avatars/elijah-johnson.jpg',
    points: 198,
    score: 4,
    goals: 81.6,
    competencies: 77.4,
    average: 79.5,
    pdi: { done: 5, total: 8 },
    training: { done: 36, total: 62 },
    feedback: { improvement: 2, favorable: 10, special: 3, express: 8.3 },
  },
  {
    id: 'emp-12',
    name: 'Fleur Cook',
    role: 'Designer de Produto Pleno',
    area: 'Produto',
    avatarUrl: '/assets/avatars/fleur-cook.jpg',
    points: 145,
    score: 3.9,
    goals: 68.2,
    competencies: 83.9,
    average: 76,
    pdi: { done: 4, total: 6 },
    training: { done: 29, total: 52 },
    feedback: { improvement: 3, favorable: 14, special: 2, express: 8.7 },
  },
];

/** Iniciais do fallback do avatar · "Ana Beltrão" vira "AB". */
export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return (first + last).toUpperCase();
}
