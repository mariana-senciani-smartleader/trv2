export interface ShrinkDiagonalProps {
  size?: number;
}

/**
 * Guardar · duas setas na diagonal apontando uma para a outra.
 *
 * SVG local: o `minimize-02` do pacote é o `minimize` do Lucide, que são
 * quatro cantos em colchete · não lê como "encolhe isto". Duas setas
 * convergindo lê.
 */
export function ShrinkDiagonal({ size = 14 }: ShrinkDiagonalProps) {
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
      {/* seta vindo do canto superior direito */}
      <path d="M14 2 9.2 6.8" />
      <path d="M9.2 3.2v3.6h3.6" />
      {/* seta vindo do canto inferior esquerdo */}
      <path d="M2 14l4.8-4.8" />
      <path d="M6.8 12.8V9.2H3.2" />
    </svg>
  );
}

export default ShrinkDiagonal;
