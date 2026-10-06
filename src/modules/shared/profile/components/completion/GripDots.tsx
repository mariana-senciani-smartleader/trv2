export interface GripDotsProps {
  size?: number;
}

/**
 * Alça de arrasto · **6 pontinhos** (2 colunas × 3 linhas).
 *
 * SVG local porque o `dots-grid` do pacote é o `grip` do Lucide, que tem 9
 * pontos (3×3) · a convenção de "arraste isto" é a de 6.
 */
export function GripDots({ size = 14 }: GripDotsProps) {
  const cols = [5, 11];
  const rows = [3, 8, 13];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {rows.map((cy) =>
        cols.map((cx) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.35" fill="currentColor" />),
      )}
    </svg>
  );
}

export default GripDots;
