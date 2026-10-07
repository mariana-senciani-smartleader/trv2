export interface ExpandDiagonalProps {
  size?: number;
}

/**
 * Abrir · duas setas na diagonal apontando para fora.
 *
 * Espelho exato do {@link ShrinkDiagonal}: mesma malha, mesmas diagonais, só
 * as pontas trocadas de lado. O par lê como um gesto e seu inverso, que é o
 * que o toast faz.
 */
export function ExpandDiagonal({ size = 14 }: ExpandDiagonalProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {/* seta indo pro canto superior direito */}
      <path d="M9.2 6.8 14 2" />
      <path d="M10.4 2H14v3.6" />
      {/* seta indo pro canto inferior esquerdo */}
      <path d="M6.8 9.2 2 14" />
      <path d="M5.6 14H2v-3.6" />
    </svg>
  );
}

export default ExpandDiagonal;
