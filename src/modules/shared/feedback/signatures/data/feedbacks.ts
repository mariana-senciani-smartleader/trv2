/**
 * Store mock do Feedback (admin) · descartável no port. Determinístico: as datas
 * são "N dias atrás" a partir de hoje, então o "pendente há" fica estável em
 * qualquer dia que o protótipo for aberto.
 */
import type { Employee, FeedbackKind, OfferedFeedback, PendingSignatureRow } from '../types';
import { buildPendingSignatureRows, toIsoDate } from '../rules';

type EmployeeSeed = [id: string, name: string, role: string, area: string, unit: string, managerId: string | null, hasSignature?: boolean];

const EMPLOYEE_SEEDS: EmployeeSeed[] = [
  ['e01', 'Ricardo Albuquerque', 'Diretor de Operações', 'Diretoria', 'São Paulo · Matriz', null],
  ['e02', 'Carla Mendes', 'Gerente Comercial', 'Comercial', 'São Paulo · Matriz', 'e01'],
  ['e03', 'Fábio Teixeira', 'Coordenador de Operações', 'Operações', 'Curitiba', 'e01'],
  ['e04', 'Luciana Prado', 'Gerente de Pessoas', 'Recursos Humanos', 'São Paulo · Matriz', 'e01'],
  ['e05', 'Marcelo Rezende', 'Gerente de Tecnologia', 'Tecnologia', 'Belo Horizonte', 'e01'],
  ['e06', 'Helena Campos', 'Coordenadora Financeira', 'Financeiro', 'São Paulo · Matriz', 'e01'],
  ['e07', 'Rodrigo Saraiva', 'Coordenador de Logística', 'Logística', 'Recife', 'e01'],
  ['e08', 'Ana Paula Ribeiro', 'Executiva de Vendas', 'Comercial', 'São Paulo · Matriz', 'e02'],
  ['e09', 'Bruno Cavalcanti', 'Consultor Comercial', 'Comercial', 'São Paulo · Matriz', 'e02'],
  ['e10', 'Juliana Moraes', 'Analista Comercial', 'Comercial', 'São Paulo · Matriz', 'e02'],
  ['e11', 'Thiago Nogueira', 'Consultor Comercial', 'Comercial', 'Campinas', 'e02', false],
  ['e12', 'Larissa Fontes', 'Executiva de Contas', 'Comercial', 'Campinas', 'e02'],
  ['e13', 'Diego Fernandes', 'Supervisor de Produção', 'Operações', 'Curitiba', 'e03'],
  ['e14', 'Patrícia Lopes', 'Analista de Qualidade', 'Operações', 'Curitiba', 'e03'],
  ['e15', 'Gustavo Henrique Melo', 'Operador de Processos', 'Operações', 'Curitiba', 'e03', false],
  ['e16', 'Renata Siqueira', 'Técnica de Segurança do Trabalho', 'Operações', 'Curitiba', 'e03'],
  ['e17', 'Wellington Batista', 'Operador de Processos', 'Operações', 'Curitiba', 'e03', false],
  ['e18', 'Camila Duarte', 'Analista de RH', 'Recursos Humanos', 'São Paulo · Matriz', 'e04'],
  ['e19', 'Felipe Arantes', 'Analista de Departamento Pessoal', 'Recursos Humanos', 'São Paulo · Matriz', 'e04'],
  ['e20', 'Mariana Couto', 'Business Partner de RH', 'Recursos Humanos', 'Campinas', 'e04'],
  ['e21', 'João Victor Pires', 'Desenvolvedor Front-end', 'Tecnologia', 'Belo Horizonte', 'e05'],
  ['e22', 'Aline Barreto', 'Analista de Dados', 'Tecnologia', 'Belo Horizonte', 'e05'],
  ['e23', 'Eduardo Quintela', 'Desenvolvedor Back-end', 'Tecnologia', 'Belo Horizonte', 'e05'],
  ['e24', 'Natália Freitas', 'Analista de Suporte', 'Tecnologia', 'Belo Horizonte', 'e05'],
  ['e25', 'Vinícius Pacheco', 'Analista de Infraestrutura', 'Tecnologia', 'Belo Horizonte', 'e05'],
  ['e26', 'Sérgio Antunes', 'Analista Financeiro', 'Financeiro', 'São Paulo · Matriz', 'e06'],
  ['e27', 'Beatriz Gouveia', 'Assistente Financeira', 'Financeiro', 'São Paulo · Matriz', 'e06'],
  ['e28', 'Otávio Rangel', 'Analista Contábil', 'Financeiro', 'São Paulo · Matriz', 'e06'],
  ['e29', 'Priscila Amaral', 'Analista de Logística', 'Logística', 'Recife', 'e07'],
  ['e30', 'Leandro Vasques', 'Conferente', 'Logística', 'Recife', 'e07', false],
  ['e31', 'Tatiane Rocha', 'Assistente de Expedição', 'Logística', 'Recife', 'e07', false],
  ['e32', 'Márcio Lacerda', 'Motorista', 'Logística', 'Recife', 'e07', false],
  ['e33', 'Daniela Fagundes', 'Analista de Transportes', 'Logística', 'Recife', 'e07'],
];

/* ─── Dados de identificação derivados do seed · fictícios e determinísticos ─── */

const BOARD_BY_AREA: Record<string, string> = {
  Diretoria: 'Presidência',
  Comercial: 'Diretoria Comercial',
  Operações: 'Diretoria de Operações',
  Logística: 'Diretoria de Operações',
  'Recursos Humanos': 'Diretoria de Pessoas',
  Tecnologia: 'Diretoria de Tecnologia',
  Financeiro: 'Diretoria Financeira',
};

const CELLS_BY_AREA: Record<string, string[]> = {
  Diretoria: ['Diretoria executiva'],
  Comercial: ['Novos negócios', 'Contas-chave'],
  Operações: ['Produção', 'Qualidade'],
  Logística: ['Expedição', 'Transportes'],
  'Recursos Humanos': ['Gente e gestão'],
  Tecnologia: ['Produto', 'Infraestrutura'],
  Financeiro: ['Controladoria'],
};

const REGION_BY_UNIT: Record<string, string> = {
  'São Paulo · Matriz': 'Sudeste',
  Campinas: 'Sudeste',
  'Belo Horizonte': 'Sudeste',
  Curitiba: 'Sul',
  Recife: 'Nordeste',
};

/** Operação e logística de chão trabalham em turnos; o resto em horário comercial. */
const SHIFT_ROLES = /^(Operador|Conferente|Assistente de Expedição|Motorista|Supervisor)/;

function jobLevelOf(role: string, index: number): string {
  if (/^Diretor/.test(role)) return 'Diretoria';
  if (/^Gerente/.test(role)) return 'Gerência';
  if (/^Coordenador/.test(role)) return 'Coordenação';
  if (/^Supervisor/.test(role)) return 'Supervisão';
  if (/^(Operador|Conferente|Assistente|Motorista)/.test(role)) return 'Operacional';
  return ['Júnior', 'Pleno', 'Sênior'][index % 3];
}

function emailOf(name: string): string {
  const slug = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .split(' ')
    .filter(Boolean);
  return `${slug[0]}.${slug[slug.length - 1]}@example.com`;
}

/** CPF fictício com dígitos verificadores válidos, derivado da posição no seed. */
function cpfOf(index: number): string {
  const base = String(100000000 + ((index + 1) * 7919393) % 900000000).padStart(9, '0').split('').map(Number);
  const digit = (digits: number[]) => {
    const sum = digits.reduce((total, value, position) => total + value * (digits.length + 1 - position), 0);
    const rest = (sum * 10) % 11;
    return rest === 10 ? 0 : rest;
  };
  const first = digit(base);
  const second = digit([...base, first]);
  const all = [...base, first, second].join('');
  return `${all.slice(0, 3)}.${all.slice(3, 6)}.${all.slice(6, 9)}-${all.slice(9)}`;
}

function admissionOf(index: number): string {
  const year = 2014 + ((index * 3) % 11);
  const month = 1 + ((index * 5) % 12);
  const day = 1 + ((index * 7) % 28);
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/** Desligados que ainda têm feedback pendente · aparecem com "Inativo" no arquivo. */
const INACTIVE_IDS = new Set(['e17', 'e25']);

export const EMPLOYEES: Employee[] = EMPLOYEE_SEEDS.map(
  ([id, name, role, area, unit, managerId, hasSignature = true], index) => {
    const cells = CELLS_BY_AREA[area] ?? ['Geral'];
    return {
      id,
      name,
      email: emailOf(name),
      document: cpfOf(index),
      registration: String(10230 + index * 37).padStart(6, '0'),
      role,
      jobLevel: jobLevelOf(role, index),
      area,
      unit,
      board: BOARD_BY_AREA[area] ?? 'Presidência',
      region: REGION_BY_UNIT[unit] ?? 'Sudeste',
      cell: cells[index % cells.length],
      shift: SHIFT_ROLES.test(role) ? ['Turno A', 'Turno B', 'Turno C'][index % 3] : 'Comercial',
      admissionDate: admissionOf(index),
      active: !INACTIVE_IDS.has(id),
      managerId,
      hasSignature,
    };
  },
);

/** `kind` + quantos dias atrás foi enviado · o resto do estado vem do grupo. */
type FeedbackSeed = [recipientId: string, authorId: string, kind: FeedbackKind, daysAgo: number];

/** Visíveis, validados e sem assinatura · o que o relatório lista. */
const PENDING: FeedbackSeed[] = [
  ['e15', 'e03', 'improvement', 118],
  ['e17', 'e03', 'favorable', 104],
  ['e32', 'e07', 'improvement', 97],
  ['e11', 'e02', 'favorable', 91],
  ['e30', 'e07', 'favorable', 88],
  ['e09', 'e02', 'improvement', 76],
  ['e24', 'e05', 'favorable', 71],
  ['e15', 'e03', 'favorable', 64],
  ['e31', 'e07', 'special', 60],
  ['e14', 'e03', 'favorable', 57],
  ['e19', 'e04', 'improvement', 52],
  ['e27', 'e06', 'favorable', 49],
  ['e13', 'e01', 'special', 45],
  ['e33', 'e07', 'improvement', 43],
  ['e10', 'e02', 'favorable', 40],
  ['e17', 'e13', 'special', 38],
  ['e23', 'e05', 'improvement', 35],
  ['e30', 'e29', 'special', 33],
  ['e12', 'e02', 'favorable', 30],
  ['e28', 'e06', 'improvement', 28],
  ['e16', 'e03', 'favorable', 26],
  ['e21', 'e05', 'special', 24],
  ['e32', 'e07', 'favorable', 21],
  ['e08', 'e10', 'special', 19],
  ['e25', 'e05', 'favorable', 17],
  ['e11', 'e02', 'improvement', 15],
  ['e20', 'e04', 'favorable', 12],
  ['e22', 'e05', 'improvement', 10],
  ['e26', 'e06', 'favorable', 8],
  ['e03', 'e01', 'favorable', 7],
  ['e31', 'e07', 'improvement', 6],
  ['e18', 'e04', 'special', 4],
  ['e29', 'e07', 'favorable', 3],
  ['e14', 'e16', 'special', 2],
  ['e09', 'e02', 'favorable', 1],
];

/* Ficam fora do relatório · existem pra regra ter o que recusar. */
const SIGNED: FeedbackSeed[] = [
  ['e08', 'e02', 'favorable', 80],
  ['e21', 'e05', 'improvement', 62],
  ['e18', 'e04', 'favorable', 44],
  ['e29', 'e07', 'improvement', 30],
  ['e22', 'e05', 'special', 9],
];
/** Oculto (`visible = 0`) · o colaborador não vê, então não tem o que assinar. */
const HIDDEN: FeedbackSeed[] = [['e24', 'e05', 'improvement', 20]];

function daysAgo(days: number, today: Date): string {
  const date = new Date(today);
  date.setDate(date.getDate() - days);
  return toIsoDate(date);
}

function buildFeedbacks(today: Date): OfferedFeedback[] {
  let sequence = 0;
  const from = (
    seeds: FeedbackSeed[],
    state: Pick<OfferedFeedback, 'visible'> & { signed: boolean },
  ): OfferedFeedback[] =>
    seeds.map(([recipientId, authorId, kind, days]) => {
      sequence += 1;
      return {
        id: `fbo-${String(sequence).padStart(3, '0')}`,
        authorId,
        recipientId,
        kind,
        sentAt: daysAgo(days, today),
        visible: state.visible,
        signedAt: state.signed ? daysAgo(Math.max(0, days - 2), today) : null,
      };
    });
  return [
    ...from(PENDING, { visible: true, signed: false }),
    ...from(SIGNED, { visible: true, signed: true }),
    ...from(HIDDEN, { visible: false, signed: false }),
  ];
}

export interface PendingSignatureReportData {
  today: string;
  rows: PendingSignatureRow[];
}

/** "GET" do relatório · no port vira a chamada ao endpoint, com as mesmas regras do lado do servidor. */
export function getPendingSignatureReport(now: Date = new Date()): PendingSignatureReportData {
  const today = toIsoDate(now);
  return {
    today,
    rows: buildPendingSignatureRows({ feedbacks: buildFeedbacks(now), employees: EMPLOYEES, today }),
  };
}
