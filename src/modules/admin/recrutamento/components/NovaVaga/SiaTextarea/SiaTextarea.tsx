import { useCallback, useEffect, useRef, useState } from 'react';
import { Icon } from '@smartleader/ui';
import { useToast } from '../../../hooks/useToast';
import {
  AREA_OPTIONS,
  CONTRACT_TYPE_OPTIONS,
  LEVEL_OPTIONS,
  MODALIDADE_OPTIONS,
  PERIOD_OPTIONS,
  SCHOOLING_OPTIONS,
  WORKING_HOURS_OPTIONS,
} from '../../../data/nova-vaga-options';
import type { NovaVagaState } from '../../../hooks/useNovaVagaForm';
import styles from './SiaTextarea.module.css';

export interface SiaTextareaProps {
  value: string;
  onChange: (value: string) => void;
  formState: NovaVagaState;
  canGenerate: boolean;
  placeholder?: string;
}

function labelFor<T extends { value: string; label: string }>(
  options: T[],
  value: string,
  fallback = 'a definir',
): string {
  return options.find((o) => o.value === value)?.label ?? fallback;
}

/* Geração mock client-side · estrutura SEO-friendly em markdown (#/##/···)
   pra valer-se da própria toolbar de hierarquia. */
function generateDescriptionFromState(state: NovaVagaState): string {
  const area = labelFor(AREA_OPTIONS, state.area, 'área a definir');
  const level = labelFor(LEVEL_OPTIONS, state.level, 'nível a definir');
  const schooling = labelFor(SCHOOLING_OPTIONS, state.schooling, 'sem requisito específico');
  const contract = labelFor(CONTRACT_TYPE_OPTIONS, state.contractType, 'a definir');
  const period = labelFor(PERIOD_OPTIONS, state.period, 'a combinar');
  const hours = labelFor(WORKING_HOURS_OPTIONS, state.workingHours, 'a combinar');
  const modalidade = state.modalidade
    ? MODALIDADE_OPTIONS.find((m) => m.value === state.modalidade)?.label ?? 'Híbrido'
    : 'Híbrido';

  return `# ${state.title}

## Sobre a vaga

Estamos contratando um(a) ${state.title} para integrar nosso time de ${area}. Esta é uma oportunidade ${contract === 'Estágio' ? 'de aprendizado e crescimento' : 'de impacto direto'} em uma posição ${level.toLowerCase()}, com modalidade ${modalidade.toLowerCase()} e regime ${period.toLowerCase()}.

## Responsabilidades principais

- Atuar de forma protagonista nos desafios da área de ${area}, propondo soluções e executando com qualidade
- Colaborar com times multidisciplinares e contribuir pra evolução contínua dos processos
- Garantir entregas alinhadas aos objetivos estratégicos da empresa
- Comunicar status, riscos e oportunidades de forma clara pros stakeholders

## Requisitos

- Formação ${schooling}
- Experiência compatível com o nível ${level.toLowerCase()}
- Boa comunicação verbal e escrita
- Postura colaborativa e foco em resultados${state.language ? `\n- Domínio do idioma selecionado` : ''}

## Diferenciais

- Vivência prévia em ambiente ágil
- Conhecimento das melhores práticas do setor
- Experiência em projetos com alta complexidade

---

## O que oferecemos

- Contrato ${contract}, ${period.toLowerCase()}, horário ${hours.toLowerCase()}
- Modalidade ${modalidade.toLowerCase()}${state.modalidade === 'hibrido' && state.daysInOffice ? ` · ${state.daysInOffice} dia(s) presencial(is) por semana${state.negotiableDays ? ' (negociável)' : ''}` : ''}
- Pacote de benefícios competitivo, alinhado às melhores práticas do mercado
- Cultura focada em desenvolvimento contínuo, autonomia e impacto

✨ Envie sua candidatura e venha construir essa jornada com a gente.`;
}

const IMPROVE_PROMPTS = [
  { id: 'improve', label: 'Melhorar texto' },
  { id: 'grammar', label: 'Corrigir gramática' },
  { id: 'formal', label: 'Tornar mais formal' },
] as const;

const EMOJI_QUICK = [
  '✨', '🚀', '💡', '📌', '🎯', '⭐', '🏆', '✅',
  '🤝', '💼', '📊', '🌍', '🌱', '💻', '🎨', '📝',
  '🎉', '🔥', '⚡', '💪', '🧠', '👀', '👋', '☕',
];

/* Heuristic · insere marker no início da linha atual + sufixo opcional após
   o cursor. Mantém o cursor logo após o marker pra digitação fluida. */
function insertHeading(
  textarea: HTMLTextAreaElement,
  prefix: string,
  current: string,
  onChange: (v: string) => void,
) {
  const start = textarea.selectionStart;
  const before = current.slice(0, start);
  const after = current.slice(textarea.selectionEnd);
  const lineStart = before.lastIndexOf('\n') + 1;
  const lineHead = before.slice(0, lineStart);
  const lineRest = before.slice(lineStart);
  /* Remove markers existentes (# ## ###) pra trocar de hierarquia. */
  const cleanedRest = lineRest.replace(/^#{1,3}\s*/, '');
  const next = `${lineHead}${prefix}${cleanedRest}${after}`;
  onChange(next);
  const cursor = lineHead.length + prefix.length + cleanedRest.length;
  requestAnimationFrame(() => {
    textarea.setSelectionRange(cursor, cursor);
    textarea.focus();
  });
}

function insertList(
  textarea: HTMLTextAreaElement,
  current: string,
  onChange: (v: string) => void,
) {
  const start = textarea.selectionStart;
  const before = current.slice(0, start);
  const after = current.slice(textarea.selectionEnd);
  const lineStart = before.lastIndexOf('\n') + 1;
  const lineHead = before.slice(0, lineStart);
  const lineRest = before.slice(lineStart);
  if (lineRest.startsWith('- ')) {
    /* Toggle off · remove o "- ". */
    const next = `${lineHead}${lineRest.slice(2)}${after}`;
    onChange(next);
    requestAnimationFrame(() => {
      const cursor = lineHead.length + lineRest.length - 2;
      textarea.setSelectionRange(cursor, cursor);
      textarea.focus();
    });
    return;
  }
  const next = `${lineHead}- ${lineRest}${after}`;
  onChange(next);
  requestAnimationFrame(() => {
    const cursor = lineHead.length + 2 + lineRest.length;
    textarea.setSelectionRange(cursor, cursor);
    textarea.focus();
  });
}

function insertDivider(
  textarea: HTMLTextAreaElement,
  current: string,
  onChange: (v: string) => void,
) {
  const start = textarea.selectionStart;
  const before = current.slice(0, start);
  const after = current.slice(textarea.selectionEnd);
  /* Garante quebras em volta. */
  const lead = before.endsWith('\n') ? '' : '\n';
  const trail = after.startsWith('\n') ? '' : '\n';
  const insert = `${lead}\n---\n${trail}`;
  const next = `${before}${insert}${after}`;
  onChange(next);
  const cursor = before.length + insert.length;
  requestAnimationFrame(() => {
    textarea.setSelectionRange(cursor, cursor);
    textarea.focus();
  });
}

function wrapSelection(
  textarea: HTMLTextAreaElement,
  marker: string,
  current: string,
  onChange: (v: string) => void,
) {
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const before = current.slice(0, start);
  const selected = current.slice(start, end);
  const after = current.slice(end);
  const inserted = selected || 'texto';
  const next = `${before}${marker}${inserted}${marker}${after}`;
  onChange(next);
  requestAnimationFrame(() => {
    /* Seleciona o texto inserido pra facilitar substituição. */
    const sStart = before.length + marker.length;
    const sEnd = sStart + inserted.length;
    textarea.setSelectionRange(sStart, sEnd);
    textarea.focus();
  });
}

function insertEmoji(
  textarea: HTMLTextAreaElement,
  emoji: string,
  current: string,
  onChange: (v: string) => void,
) {
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const next = `${current.slice(0, start)}${emoji}${current.slice(end)}`;
  onChange(next);
  requestAnimationFrame(() => {
    const cursor = start + emoji.length;
    textarea.setSelectionRange(cursor, cursor);
    textarea.focus();
  });
}

export function SiaTextarea({
  value,
  onChange,
  formState,
  canGenerate,
  placeholder = 'Descreva a vaga · ou use a SIA pra gerar automaticamente.',
}: SiaTextareaProps) {
  const { show: showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const emojiBtnRef = useRef<HTMLButtonElement>(null);
  const emojiPopoverRef = useRef<HTMLDivElement>(null);

  /* Auto-grow · ajusta height conforme conteúdo · respeitando max-height
     definido no CSS (720px) e mantendo overflow visível. */
  const autoSize = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 720)}px`;
  }, []);

  /* Roda no mount + sempre que value muda externamente (geração SIA, etc.). */
  useEffect(() => {
    autoSize();
  }, [value, autoSize]);

  /* Click outside fecha emoji picker. */
  useEffect(() => {
    if (!emojiOpen) return;
    function handleClick(e: MouseEvent) {
      const target = e.target as Node;
      if (emojiPopoverRef.current?.contains(target)) return;
      if (emojiBtnRef.current?.contains(target)) return;
      setEmojiOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [emojiOpen]);

  async function handleGenerate() {
    if (!canGenerate || loading) return;
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    const generated = generateDescriptionFromState(formState);
    onChange(generated);
    setLoading(false);
    showToast({ message: 'Descrição gerada pela SIA', variant: 'success' });
  }

  async function handleImprove(promptId: string) {
    if (loading || !value.trim()) return;
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    const prefix =
      promptId === 'improve'
        ? '[Texto melhorado]\n\n'
        : promptId === 'grammar'
          ? '[Gramática corrigida]\n\n'
          : '[Versão mais formal]\n\n';
    onChange(prefix + value);
    setLoading(false);
    showToast({
      message:
        promptId === 'improve'
          ? 'Texto melhorado'
          : promptId === 'grammar'
            ? 'Gramática corrigida'
            : 'Texto reformulado · mais formal',
      variant: 'success',
    });
  }

  function withTextarea(fn: (el: HTMLTextAreaElement) => void) {
    return () => {
      // eslint-disable-next-line react-hooks/refs -- ref lido dentro do closure retornado (executa no clique, não no render) · acesso seguro
      const el = textareaRef.current;
      if (el) fn(el);
    };
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.toolbar}>
        <button
          type="button"
          className={styles.toolbarBtn}
          aria-label="Título H1"
          title="H1"
          onClick={withTextarea((el) => insertHeading(el, '# ', value, onChange))}
        >
          <strong style={{ fontSize: 13 }}>H1</strong>
        </button>
        <button
          type="button"
          className={styles.toolbarBtn}
          aria-label="Título H2"
          title="H2"
          onClick={withTextarea((el) => insertHeading(el, '## ', value, onChange))}
        >
          <strong style={{ fontSize: 12 }}>H2</strong>
        </button>
        <button
          type="button"
          className={styles.toolbarBtn}
          aria-label="Título H3"
          title="H3"
          onClick={withTextarea((el) => insertHeading(el, '### ', value, onChange))}
        >
          <strong style={{ fontSize: 11 }}>H3</strong>
        </button>

        <span className={styles.toolbarDivider} aria-hidden="true" />

        <button
          type="button"
          className={styles.toolbarBtn}
          aria-label="Negrito"
          title="Negrito (markdown **)"
          onClick={withTextarea((el) => wrapSelection(el, '**', value, onChange))}
        >
          <strong>B</strong>
        </button>
        <button
          type="button"
          className={styles.toolbarBtn}
          data-italic="true"
          aria-label="Itálico"
          title="Itálico (markdown *)"
          onClick={withTextarea((el) => wrapSelection(el, '*', value, onChange))}
        >
          <em>I</em>
        </button>
        <button
          type="button"
          className={styles.toolbarBtn}
          data-underline="true"
          aria-label="Sublinhado"
          title="Sublinhado (markdown _)"
          onClick={withTextarea((el) => wrapSelection(el, '_', value, onChange))}
        >
          U
        </button>

        <span className={styles.toolbarDivider} aria-hidden="true" />

        <button
          type="button"
          className={styles.toolbarBtn}
          aria-label="Lista"
          title="Lista (markdown -)"
          onClick={withTextarea((el) => insertList(el, value, onChange))}
        >
          <Icon name="list" size={16} />
        </button>
        <button
          type="button"
          className={styles.toolbarBtn}
          aria-label="Divisor"
          title="Divisor horizontal (---)"
          onClick={withTextarea((el) => insertDivider(el, value, onChange))}
        >
          <Icon name="minus" size={16} />
        </button>

        <span className={styles.toolbarBtnAnchor}>
          <button
            ref={emojiBtnRef}
            type="button"
            className={styles.toolbarBtn}
            aria-label="Emoji"
            title="Inserir emoji"
            aria-haspopup="dialog"
            aria-expanded={emojiOpen}
            onClick={() => setEmojiOpen((p) => !p)}
          >
            <Icon name="face-smile" size={16} />
          </button>
          {emojiOpen && (
            <div ref={emojiPopoverRef} className={styles.emojiPopover} role="dialog" aria-label="Emoji picker">
              {EMOJI_QUICK.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  className={styles.emojiBtn}
                  onClick={() => {
                    const el = textareaRef.current;
                    if (el) insertEmoji(el, emoji, value, onChange);
                    setEmojiOpen(false);
                  }}
                  aria-label={`Inserir ${emoji}`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}
        </span>

        <button
          type="button"
          className={styles.siaButton}
          onClick={handleGenerate}
          disabled={!canGenerate || loading}
          data-loading={loading}
          title={
            !canGenerate
              ? 'Preencha título, área e tipo de contrato pra gerar com SIA'
              : 'Gerar descrição com SIA'
          }
        >
          <span className={styles.siaIcon} aria-hidden="true">
            <Icon name={loading ? 'loading-02' : 'stars-02'} size={16} />
          </span>
          {loading ? 'Gerando...' : 'Gerar com SIA'}
        </button>
      </div>

      <textarea
        ref={textareaRef}
        className={styles.textarea}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onInput={autoSize}
        placeholder={placeholder}
      />

      {value.trim().length > 0 && (
        <div className={styles.improveBar}>
          <span className={styles.improveLabel}>Refinar com SIA:</span>
          {IMPROVE_PROMPTS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={styles.improveChip}
              onClick={() => handleImprove(p.id)}
              disabled={loading}
            >
              <Icon name="stars-02" size={12} />
              {p.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
