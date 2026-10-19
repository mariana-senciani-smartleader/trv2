import { useRef, type KeyboardEvent } from 'react';
import type { RespondentScaleOption, RespondentScaleStyle } from '../../types';
import { SurveyEmoji } from './SurveyEmoji';
import styles from './ScaleOptions.module.css';

interface ScaleOptionsProps {
  /** id do texto da pergunta · nomeia o grupo pros leitores de tela. */
  labelledBy: string;
  style: RespondentScaleStyle;
  options: RespondentScaleOption[];
  value: number | null;
  onChange: (value: number) => void;
}

/**
 * Seletor de Sentimentos · uma caixa por opção, lado a lado, todas do mesmo tamanho.
 * Serve ao número do e-NPS, ao emoji + rótulo (Sentimentos, Psicossocial,
 * Satisfação) e ao só-rótulo do modal (Preferência).
 *
 * Por que não o `RadioGroup` do DS: o cartão dele tem a bolinha do rádio e o ícone à
 * esquerda numa caixinha de 32px, e aqui o emoji vem em cima, grande, sem bolinha (o
 * padrão que o Victor escolheu pra todas as pesquisas). As alternativas em lista da
 * tela inteira usam o `RadioGroup` (decisão de 08/10/2026). É um `radiogroup` com tokens.
 * Teclado de grupo de rádio: Tab entra na opção marcada (ou na primeira), setas
 * mudam a opção, Home/End vão às pontas.
 */
export function ScaleOptions({ labelledBy, style, options, value, onChange }: ScaleOptionsProps) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const selectedIndex = options.findIndex((option) => option.value === value);
  const focusIndex = selectedIndex === -1 ? 0 : selectedIndex;

  const select = (index: number) => {
    onChange(options[index].value);
    buttons.current[index]?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = options.length - 1;
    const next: Record<string, number> = {
      ArrowRight: Math.min(index + 1, last),
      ArrowDown: Math.min(index + 1, last),
      ArrowLeft: Math.max(index - 1, 0),
      ArrowUp: Math.max(index - 1, 0),
      Home: 0,
      End: last,
    };
    if (!(event.key in next)) return;
    event.preventDefault();
    select(next[event.key]);
  };

  return (
    <div
      className={styles.options}
      role="radiogroup"
      aria-labelledby={labelledBy}
    >
      {options.map((option, index) => (
        <button
          key={option.value}
          ref={(element) => {
            buttons.current[index] = element;
          }}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          tabIndex={index === focusIndex ? 0 : -1}
          className={styles.option}
          data-style={style}
          onClick={() => select(index)}
          onKeyDown={(event) => handleKeyDown(event, index)}
        >
          {style === 'emoji' && option.emoji && (
            <SurveyEmoji name={option.emoji} />
          )}
          <span className={styles.label}>{option.label}</span>
        </button>
      ))}
    </div>
  );
}
