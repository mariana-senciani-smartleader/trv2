export interface ArrowDownLongProps {
  size?: number;
}

/**
 * Flecha de haste longa com ponta triangular **cheia**.
 *
 * SVG local porque o set do DS é Lucide, e lá toda seta tem a ponta aberta
 * (dois traços). A análise pediu ponta cheia de propósito: chevron e seta
 * vazada sugerem "abre alguma coisa embaixo", e aqui a ação rola a página até
 * a seção · nada expande. Proposta de variante no pacote em
 * `.sml-ui-pending/icon-solid-arrow.md`.
 */
export function ArrowDownLong({ size = 16 }: ArrowDownLongProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M8 1.5v8.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path d="M8 14.5 4.25 9.25h7.5L8 14.5Z" fill="currentColor" />
    </svg>
  );
}

export default ArrowDownLong;
