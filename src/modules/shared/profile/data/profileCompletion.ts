/**
 * Completude do perfil · modelo do protótipo (task 86agmc1xx, rev 2).
 *
 * A matriz foi fechada na rodada 2: **8 itens contáveis** e 4 blocos
 * opcionais, que ficam fora do cálculo e ganham o rótulo "opcional" na tela ·
 * quem acabou de entrar pode simplesmente não ter projeto, artigo ou anexo, e
 * não faz sentido cobrar isso.
 *
 * Com 8 itens o meio da jornada é 4 de 8 = **50% exato**, então os três
 * estados do protótipo casam com valores reais.
 */

/** Forma que o componente assume ao rolar a página. */
export type FloatLayoutId = 'side' | 'pill';

/** Estado simulado pelo seletor do protótipo. */
export type CompletionStateId = 'empty' | 'partial' | 'complete';

/** Como o componente está aparecendo agora · ele nunca fecha, só troca de forma. */
export type CompletionShape = 'card' | 'float' | 'stashed';

export interface CompletionItem {
  id: string;
  label: string;
  /** Âncora do alvo na página · destino do scroll suave + pulso. */
  sectionId: string;
  /** Regra de preenchimento, pra documentar o critério de contagem. */
  rule?: string;
}

/**
 * Os 8 itens que contam para o percentual.
 *
 * `Foto de perfil` não é um bloco da aba Perfil · a âncora dela é o próprio
 * avatar no header.
 */
export const COMPLETION_ITEMS: readonly CompletionItem[] = [
  { id: 'photo', label: 'Foto de perfil', sectionId: 'profile-photo' },
  { id: 'about', label: 'Sobre mim', sectionId: 'profile-about', rule: '≥ 1 caractere' },
  { id: 'registration', label: 'Informações de Cadastro', sectionId: 'profile-registration' },
  { id: 'custom-fields', label: 'Campos Personalizados', sectionId: 'profile-custom-fields' },
  { id: 'education', label: 'Formação', sectionId: 'profile-education', rule: '≥ 1 registro' },
  { id: 'experience', label: 'Experiências', sectionId: 'profile-experience', rule: '≥ 1 registro' },
  {
    id: 'certifications',
    label: 'Certificações',
    sectionId: 'profile-certifications',
    rule: '≥ 1 registro',
  },
  { id: 'languages', label: 'Idiomas', sectionId: 'profile-languages', rule: '≥ 1 registro' },
];

/** Blocos que ficam fora do cálculo · recebem o rótulo "opcional" na tela. */
export const OPTIONAL_BLOCK_IDS: readonly string[] = [
  'profile-projects',
  'profile-volunteering',
  'profile-articles',
  'profile-attachments',
];

export interface CompletionStateOption {
  id: CompletionStateId;
  label: string;
  /** Descrição curta pro seletor do protótipo. */
  hint: string;
  /** Itens preenchidos nesse estado · lista explícita, não "os N primeiros". */
  doneIds: readonly string[];
}

/**
 * Os três pontos da jornada que o protótipo demonstra.
 *
 * O meio são os **quatro primeiros** itens da lista · 4 de 8, 50% cravado.
 * Antes eram Foto, Sobre mim, Formação e Experiências, que é o estado de
 * exemplo da análise, mas espalhados assim a lista do float ficava
 * intercalada (feito, feito, falta, falta, feito, feito…) e não lia como
 * progressão. Agrupados no início, a fila fica óbvia.
 */
export const COMPLETION_STATES: readonly CompletionStateOption[] = [
  { id: 'empty', label: '0%', hint: 'perfil vazio', doneIds: [] },
  {
    id: 'partial',
    label: '50%',
    hint: '4 de 8',
    doneIds: ['photo', 'about', 'registration', 'custom-fields'],
  },
  {
    id: 'complete',
    label: '100%',
    hint: 'confete + modal',
    doneIds: COMPLETION_ITEMS.map((i) => i.id),
  },
];

/* Só o nome da posição: são duas opções e a diferença é óbvia na tela ·
   a linha de apoio ("canto direito", "inferior central") só repetia o rótulo
   com outras palavras. O seletor de estado mantém a dele, que informa algo
   que o rótulo não diz. */
export const FLOAT_LAYOUTS: readonly { id: FloatLayoutId; label: string }[] = [
  { id: 'side', label: 'Lateral' },
  { id: 'pill', label: 'Inferior' },
];

export interface CompletionSnapshot {
  items: readonly CompletionItem[];
  doneIds: ReadonlySet<string>;
  doneCount: number;
  total: number;
  percent: number;
  pending: readonly CompletionItem[];
  isComplete: boolean;
}

/** Deriva o retrato de completude a partir do estado escolhido no protótipo. */
export function completionFor(stateId: CompletionStateId): CompletionSnapshot {
  const state = COMPLETION_STATES.find((s) => s.id === stateId) ?? COMPLETION_STATES[0];
  const doneIds = new Set(state.doneIds);
  const total = COMPLETION_ITEMS.length;

  return {
    items: COMPLETION_ITEMS,
    doneIds,
    doneCount: doneIds.size,
    total,
    percent: Math.round((doneIds.size / total) * 100),
    pending: COMPLETION_ITEMS.filter((i) => !doneIds.has(i.id)),
    isComplete: doneIds.size === total,
  };
}

/** Quantas pendências o texto lista por extenso antes de resumir. */
const PENDING_INLINE_LIMIT = 2;

/** "Informações de Cadastro, Certificações e mais 2". */
export function pendingLabel(pending: readonly CompletionItem[]): string {
  const labels = pending.map((i) => i.label);
  if (labels.length === 0) return '';
  if (labels.length === 1) return labels[0];

  if (labels.length <= PENDING_INLINE_LIMIT + 1) {
    return `${labels.slice(0, -1).join(', ')} e ${labels[labels.length - 1]}`;
  }

  const shown = labels.slice(0, PENDING_INLINE_LIMIT).join(', ');
  return `${shown} e mais ${labels.length - PENDING_INLINE_LIMIT}`;
}

/**
 * Como posicionar o bloco de destino.
 *
 * - `auto` · só rola se ele não estiver inteiro na tela (clique na lista do
 *   float, onde puxar a página sem necessidade só desorienta).
 * - `center` · rola sempre e deixa o bloco no meio da tela. É o CTA
 *   "Completar agora": ele promete "vou te levar aí pra preencher", então o
 *   bloco tem que chegar inteiro e no centro, pronto pra uso.
 */
export type SectionAlign = 'auto' | 'center';

/** Folga acima do bloco quando ele não cabe inteiro na tela. */
const SCROLL_OFFSET = 24;

/** Rola até a seção · o pulso do contorno fica com quem chamou. */
export function goToSection(sectionId: string, align: SectionAlign = 'auto'): void {
  const el = document.getElementById(sectionId);
  if (!el) return;

  const rect = el.getBoundingClientRect();

  if (align === 'center') {
    const top = rect.top + window.scrollY;
    /* Bloco mais alto que a janela não tem centro útil: centralizar cortaria
       justamente o título e os primeiros campos. Nesse caso encosta no topo. */
    const fits = rect.height + SCROLL_OFFSET * 2 <= window.innerHeight;
    const target = fits
      ? top - (window.innerHeight - rect.height) / 2
      : top - SCROLL_OFFSET;

    window.scrollTo({ top: Math.max(target, 0), behavior: 'smooth' });
    return;
  }

  const visible = rect.top >= 0 && rect.bottom <= window.innerHeight;
  if (!visible) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
