/**
 * Indicações por avaliação (mock) · DESCARTA no port (vira `all-indications`,
 * `indications`, `toggle-status` e afins). Fica em memória do módulo, então
 * vale pela sessão inteira e é a mesma para admin, líder e colaborador: o que
 * a Julia indica aparece na validação do admin na hora.
 *
 * As datas nascem relativas a hoje para os períodos seguirem abertos no
 * protótipo, qualquer que seja o dia em que ele roda.
 */
import { useSyncExternalStore } from 'react';
import { todayIso } from '../../rules/dashboard';
import type { EvaluationIndications, EvaluatorPair, Indication, IndicationConfig, IndicationItem } from '../types';
import { ADMIN_NAME, ME_ID, PEOPLE, findPerson } from './people';

function shift(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return todayIso(date);
}

function stamp(days: number, time: string): string {
  return `${shift(days)}T${time}`;
}

const BASE_CONFIG: IndicationConfig = {
  indicationStart: null,
  indicationEnd: null,
  validationStart: null,
  validationEnd: null,
  validatedBy: 'leaders-and-admins',
  employeeCanIndicate: true,
  leaderCanIndicate: true,
  whoCanIndicate: 'both',
  required: 2,
  maxIndications: 4,
  tenure: { compare: 'more', value: 0, unit: 'day' },
  maxTimesAccepted: 10,
};

const pending = (indicatedId: string): IndicationItem => ({
  indicatedId,
  status: null,
  unallowed: false,
  rejectedBy: null,
  resolvedAt: null,
  resolvedBy: null,
  history: [],
});

const accepted = (indicatedId: string, by: string, at: string): IndicationItem => ({
  ...pending(indicatedId),
  status: 'accepted',
  resolvedAt: at,
  resolvedBy: by,
});

const rejected = (indicatedId: string, by: string, at: string): IndicationItem => ({
  ...pending(indicatedId),
  status: 'rejected',
  rejectedBy: by,
  resolvedAt: at,
  resolvedBy: by,
});

/** Todo mundo se autoavalia e é avaliado pelo líder direto · os pares regulares. */
function regularPairs(extra: Array<[evaluatorId: string, evaluatedId: string]> = []): EvaluatorPair[] {
  const pairs: EvaluatorPair[] = PEOPLE.flatMap((person) => [
    { evaluatorId: person.id, evaluatedId: person.id, viaIndication: false, regular: true },
    ...(person.leaderId
      ? [{ evaluatorId: person.leaderId, evaluatedId: person.id, viaIndication: false, regular: true }]
      : []),
  ]);
  return [...pairs, ...extra.map(([evaluatorId, evaluatedId]) => ({ evaluatorId, evaluatedId, viaIndication: false, regular: true }))];
}

/** Rejeição que o avaliado já viu ("Entendi") e trocou por outra pessoa. */
const acknowledged = (indicatedId: string, by: string, at: string): IndicationItem => ({
  ...rejected(indicatedId, by, at),
  unallowed: true,
});

/**
 * Trilha do seed · todo indicado nasce com "indicated" (pelo avaliado, antes
 * de qualquer validação) e ganha o evento da validação e o "Entendi".
 */
function withHistory(indication: Indication, indicatedAt: string): Indication {
  const author = findPerson(indication.evaluatedId)?.name ?? '';
  return {
    ...indication,
    items: indication.items.map((item) => ({
      ...item,
      history: [
        { kind: 'indicated', by: author, at: indicatedAt },
        ...(item.status && item.resolvedAt ? [{ kind: item.status, by: item.resolvedBy ?? '', at: item.resolvedAt }] : []),
        ...(item.unallowed && item.resolvedAt ? [{ kind: 'acknowledged' as const, by: author, at: item.resolvedAt.replace(/T.*/, 'T19:05') }] : []),
      ],
    })),
  };
}

/** Os aceites do seed viram par, como o backend faz. */
function build(
  evaluationId: string,
  config: Partial<IndicationConfig>,
  seed: Indication[],
  extraPairs: Array<[string, string]> = [],
): EvaluationIndications {
  const indicatedAt = `${config.indicationStart ?? shift(-9)}T08:30`;
  const indications = seed.map((indication) => withHistory(indication, indicatedAt));
  let pairs = regularPairs(extraPairs);
  for (const indication of indications) {
    for (const item of indication.items) {
      if (item.status !== 'accepted') continue;
      const matches = (pair: EvaluatorPair) =>
        pair.evaluatorId === item.indicatedId && pair.evaluatedId === indication.evaluatedId;
      pairs = pairs.some(matches)
        ? pairs.map((pair) => (matches(pair) ? { ...pair, viaIndication: true } : pair))
        : [...pairs, { evaluatorId: item.indicatedId, evaluatedId: indication.evaluatedId, viaIndication: true, regular: false }];
    }
  }
  return { evaluationId, config: { ...BASE_CONFIG, ...config }, indications, pairs };
}

const OPEN_PERIODS: Partial<IndicationConfig> = {
  indicationStart: shift(-10),
  indicationEnd: shift(15),
  validationStart: shift(-5),
  validationEnd: shift(25),
};

const SEED: EvaluationIndications[] = [
  /* Avaliação da lista do PDI · a Julia indica (colaborador) e valida a equipe direta (líder). */
  build(
    '7650',
    OPEN_PERIODS,
    [
      {
        id: 'ind-7650-julia',
        evaluatedId: ME_ID,
        notification:
          'O Lucas estará de licença durante todo o período de avaliação. Indique outra pessoa da área Financeira que acompanhe o seu trabalho.',
        items: [accepted('p-pedro', ADMIN_NAME, stamp(-3, '09:12')), rejected('p-lucas', ADMIN_NAME, stamp(-2, '16:40'))],
      },
      {
        id: 'ind-7650-angelina',
        evaluatedId: 'p-angelina',
        notification: '',
        items: [pending('p-bruno'), pending('p-carla'), pending('p-natalia')],
      },
      {
        id: 'ind-7650-marcos',
        evaluatedId: 'p-marcos',
        notification: '',
        items: [
          accepted('p-mariana', 'Julia Roberts', stamp(-4, '10:03')),
          rejected('p-igor', 'Julia Roberts', stamp(-4, '10:04')),
          pending('p-otavio'),
        ],
      },
      {
        id: 'ind-7650-fernanda',
        evaluatedId: 'p-fernanda',
        notification: '',
        items: [accepted('p-diego', 'Julia Roberts', stamp(-1, '14:22')), accepted('p-igor', 'Julia Roberts', stamp(-1, '14:23'))],
      },
      {
        id: 'ind-7650-ricardo',
        evaluatedId: 'p-ricardo',
        notification: '',
        items: [pending('p-fernanda'), pending('p-eduarda')],
      },
      {
        id: 'ind-7650-bruno',
        evaluatedId: 'p-bruno',
        notification: '',
        items: [pending('p-gabriel'), pending('p-mariana')],
      },
      /* Print do card 86abjq1m4: homônimos e uma rejeição que a Mariana já
         trocou por outra pessoa (vagas cheias · na Atual vira "Remover"). */
      {
        id: 'ind-7650-mariana',
        evaluatedId: 'p-mariana',
        notification: 'O Felipe da Filial Recife não acompanha o seu trabalho. Indique alguém da sua unidade.',
        items: [
          pending('p-felipe-sp'),
          acknowledged('p-felipe-rec', ADMIN_NAME, stamp(-3, '17:20')),
          accepted('p-gabriel', ADMIN_NAME, stamp(-3, '17:21')),
          pending('p-acacio'),
          pending('p-pedro'),
        ],
      },
      {
        id: 'ind-7650-carla',
        evaluatedId: 'p-carla',
        notification: '',
        items: [accepted('p-helena', ADMIN_NAME, stamp(-2, '11:30')), pending('p-natalia')],
      },
      /* Avaliação cruzada (card 86ajjhzty) · o Gabriel e o Bruno se indicaram (pendentes)
         e o Gabriel já avalia a Mariana, porque a indicação dela para ele foi aceita.
         Com a Helena, "Aceitar pendentes" confirma "2 de 3". Os cruzamentos por
         hierarquia já vêm do seed: Angelina → Carla e Natália, Marcos → Mariana,
         Fernanda → Diego e Igor, Ricardo → Eduarda. */
      {
        id: 'ind-7650-gabriel',
        evaluatedId: 'p-gabriel',
        notification: '',
        items: [pending('p-bruno'), pending('p-mariana'), pending('p-helena')],
      },
    ],
    /* A Fernanda já avalia o Ricardo · aceitar a indicação dela pede confirmação.
       A Eduarda também já avalia o Ricardo, que é líder dela: indicar a Eduarda
       dispara os dois avisos (já é avaliador + avaliação cruzada). */
    [
      ['p-fernanda', 'p-ricardo'],
      ['p-eduarda', 'p-ricardo'],
    ],
  ),
  /* Pares extras (card 86ajjhzty) · toda avaliação com indicação tem um caso de cada
     selo: o primeiro par vira "Avaliação cruzada" (o avaliado já avalia o indicado),
     o segundo vira "Já é avaliador" (o indicado já avalia o avaliado). */
  build(
    'ev-07',
    OPEN_PERIODS,
    [
      { id: 'ind-07-diego', evaluatedId: 'p-diego', notification: '', items: [pending('p-igor'), pending('p-sergio')] },
      { id: 'ind-07-renata', evaluatedId: 'p-renata', notification: '', items: [pending('p-diego')] },
    ],
    [
      ['p-diego', 'p-igor'],
      ['p-sergio', 'p-diego'],
    ],
  ),
  /* Limite de aceites baixo · o Pedro já foi aceito duas vezes. */
  build(
    'ev-08',
    { ...OPEN_PERIODS, maxTimesAccepted: 2 },
    [
      { id: 'ind-08-otavio', evaluatedId: 'p-otavio', notification: '', items: [accepted('p-pedro', ADMIN_NAME, stamp(-6, '08:50'))] },
      { id: 'ind-08-tatiane', evaluatedId: 'p-tatiane', notification: '', items: [accepted('p-pedro', ADMIN_NAME, stamp(-6, '08:52'))] },
      {
        id: 'ind-08-eduarda',
        evaluatedId: 'p-eduarda',
        notification: '',
        items: [pending('p-pedro'), pending('p-lucas'), pending('p-otavio')],
      },
    ],
    [
      ['p-eduarda', 'p-otavio'],
      ['p-lucas', 'p-eduarda'],
    ],
  ),
  /* Validação encerrada · a tela mostra o alerta de período e não deixa validar. */
  build(
    'ev-09',
    { indicationStart: shift(-60), indicationEnd: shift(-45), validationStart: shift(-44), validationEnd: shift(-30) },
    [
      {
        id: 'ind-09-angelina',
        evaluatedId: 'p-angelina',
        notification: '',
        items: [accepted('p-carla', 'Julia Roberts', stamp(-40, '15:10')), pending('p-helena')],
      },
      { id: 'ind-09-marcos', evaluatedId: 'p-marcos', notification: '', items: [pending('p-mariana'), pending('p-bruno')] },
    ],
    /* Os cruzamentos daqui vêm da hierarquia (Angelina e Marcos indicaram liderados);
       a Mariana também já avalia o Marcos, então ela leva os dois selos. */
    [['p-mariana', 'p-marcos']],
  ),
  build(
    'ev-11',
    OPEN_PERIODS,
    [{ id: 'ind-11-igor', evaluatedId: 'p-igor', notification: '', items: [pending('p-diego'), pending('p-renata')] }],
    [
      ['p-igor', 'p-diego'],
      ['p-renata', 'p-igor'],
    ],
  ),
  build(
    'ev-12',
    { indicationStart: shift(-400), indicationEnd: shift(-380), validationStart: shift(-379), validationEnd: shift(-360) },
    [
      {
        id: 'ind-12-lucas',
        evaluatedId: 'p-lucas',
        notification: '',
        items: [accepted('p-tatiane', ADMIN_NAME, stamp(-370, '10:00')), accepted('p-eduarda', ADMIN_NAME, stamp(-370, '10:01'))],
      },
    ],
    [
      ['p-lucas', 'p-tatiane'],
      ['p-eduarda', 'p-lucas'],
    ],
  ),
];

/*
 * Os dados ficam na sessão do navegador para sobreviver à troca de perfil
 * (que recarrega a página): o colaborador dá "Entendi" e o admin vê a ciência
 * depois. Fechar a aba volta ao seed. DESCARTA no port junto com o mock.
 */
/* `-v2` · o seed ganhou os casos de avaliação cruzada (card 86ajjhzty); a chave nova
   descarta a sessão antiga, senão a aba já aberta continuaria sem eles. */
const SESSION_KEY = 'sl-proto-indications-v2';

function loadSession(): Map<string, EvaluationIndications> | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const entries = JSON.parse(raw) as EvaluationIndications[];
    return new Map(entries.map((entry) => [entry.evaluationId, entry]));
  } catch {
    return null;
  }
}

function saveSession(next: Map<string, EvaluationIndications>): void {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify([...next.values()]));
  } catch {
    /* sem sessão disponível, o protótipo segue só em memória */
  }
}

let state = loadSession() ?? new Map(SEED.map((entry) => [entry.evaluationId, entry]));
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** `null` = a avaliação não usa indicação (`can_choose_evaluator` desligado). */
export function getIndications(evaluationId: string): EvaluationIndications | null {
  return state.get(evaluationId) ?? null;
}

export function updateIndications(
  evaluationId: string,
  update: (current: EvaluationIndications) => EvaluationIndications,
): void {
  const current = state.get(evaluationId);
  if (!current) return;
  state = new Map(state).set(evaluationId, update(current));
  saveSession(state);
  listeners.forEach((listener) => listener());
}

export function useIndications(evaluationId: string): EvaluationIndications | null {
  return useSyncExternalStore(subscribe, () => getIndications(evaluationId));
}

let sequence = 0;

export function nextIndicationId(): string {
  sequence += 1;
  return `ind-new-${sequence}`;
}

/** Todas as avaliações com indicação · a lista do admin conta as pessoas que indicaram em cada uma. */
export function useIndicationsByEvaluation(): ReadonlyMap<string, EvaluationIndications> {
  return useSyncExternalStore(subscribe, () => state);
}

/** Carimbo do momento da ação · `AAAA-MM-DDTHH:MM`. */
export function nowStamp(): string {
  const now = new Date();
  const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  return `${todayIso(now)}T${time}`;
}
