import { splitVariableText } from '../lib/prepareEmailHtml';

export interface VariableTextProps {
  text: string;
}

/**
 * Texto puro com os placeholders (`{name}`) destacados · usado no assunto, que
 * não é rich text e portanto não passa por `dangerouslySetInnerHTML`.
 *
 * Emite o mesmo `span[data-sia-variable]` que o chip do editor serializa, então
 * herda o estilo sem CSS próprio.
 */
export function VariableText({ text }: VariableTextProps) {
  return (
    <>
      {splitVariableText(text).map((part, index) =>
        part.isVariable ? (
          <span key={`${index}-${part.value}`} data-sia-variable={part.value.slice(1, -1)}>
            {part.value}
          </span>
        ) : (
          <span key={`${index}-${part.value}`}>{part.value}</span>
        ),
      )}
    </>
  );
}
