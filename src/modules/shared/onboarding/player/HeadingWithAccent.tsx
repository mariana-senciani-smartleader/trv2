import { useEffect, useMemo } from 'react';
import styles from './StepFrame.module.css';

interface HeadingWithAccentProps {
  fullText: string;
  startWhen: boolean;
  onDone?: () => void;
  /* Delay antes da primeira palavra começar. */
  baseDelayMs?: number;
  /* Espaço entre o início de cada palavra. */
  staggerMs?: number;
  /* Duração da animação de cada palavra. */
  wordDurationMs?: number;
}

interface Token {
  text: string;
  accent: boolean;
  isWord: boolean;
  wordIndex: number; // -1 se não for palavra
}

/* Word-by-word reveal · blur+opacity+translate inspirado no efeito
   onboarding do Natural AI (Gleb Kuznetsov). Palavras marcadas com
   `*x*` em fullText ganham gradient text (.accent). Animação pura CSS,
   `onDone` dispara após a última palavra terminar pra coordenar o resto
   do StepFrame. */
export function HeadingWithAccent({
  fullText,
  startWhen,
  onDone,
  baseDelayMs = 80,
  staggerMs = 90,
  wordDurationMs = 700,
}: HeadingWithAccentProps) {
  const tokens = useMemo(() => tokenize(fullText), [fullText]);

  const wordCount = useMemo(
    () => tokens.filter((t) => t.isWord).length,
    [tokens],
  );

  const totalMs =
    wordCount > 0 ? baseDelayMs + (wordCount - 1) * staggerMs + wordDurationMs : 0;

  useEffect(() => {
    if (!startWhen || !onDone) return;
    const id = window.setTimeout(onDone, totalMs);
    return () => window.clearTimeout(id);
  }, [startWhen, onDone, totalMs]);

  if (!startWhen) return null;

  return (
    <>
      {tokens.map((tok, i) => {
        if (!tok.isWord) {
          return <span key={i}>{tok.text}</span>;
        }
        const delay = baseDelayMs + tok.wordIndex * staggerMs;
        const cls = `${styles.word} ${tok.accent ? styles.accent : ''}`;
        return (
          <span
            key={i}
            className={cls}
            style={{
              animationDelay: `${delay}ms`,
              animationDuration: `${wordDurationMs}ms`,
            }}
          >
            {tok.text}
          </span>
        );
      })}
    </>
  );
}

/* Quebra fullText preservando espaços. Cada palavra (sequência sem espaço)
   é um token isWord; cada bloco de espaços é um token solto pra manter o
   fluxo do texto. Asteriscos `*x*` marcam segmentos accent · accent envolve
   as palavras inteiras dentro dos asteriscos. */
function tokenize(full: string): Token[] {
  const segments = parseAccentSegments(full);
  const tokens: Token[] = [];
  let wordCounter = 0;
  for (const seg of segments) {
    const parts = seg.text.split(/(\s+)/);
    for (const part of parts) {
      if (!part) continue;
      const isWhitespace = /^\s+$/.test(part);
      const isWord = !isWhitespace;
      tokens.push({
        text: part,
        accent: seg.accent,
        isWord,
        wordIndex: isWord ? wordCounter++ : -1,
      });
    }
  }
  return tokens;
}

interface Segment {
  text: string;
  accent: boolean;
}

function parseAccentSegments(full: string): Segment[] {
  const out: Segment[] = [];
  const re = /\*([^*]+)\*/g;
  let last = 0;
  let m: RegExpExecArray | null = re.exec(full);
  while (m !== null) {
    if (m.index > last) out.push({ text: full.slice(last, m.index), accent: false });
    out.push({ text: m[1], accent: true });
    last = m.index + m[0].length;
    m = re.exec(full);
  }
  if (last < full.length) out.push({ text: full.slice(last), accent: false });
  return out;
}
