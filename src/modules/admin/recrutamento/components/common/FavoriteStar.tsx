interface FavoriteStarProps {
  size?: number;
}

/* Estrela cheia amarela · marca candidato favoritado na tabela, kanban e drawer.
   O `Icon name="star-01"` do sml-ui é stroke (contorno vazado); aqui precisamos
   PREENCHIDA, então usamos SVG inline (path do Lucide star). Cor = token amarelo
   do DS (`--sl-warning-300` = #fec84b · a escala warning não tem 400). */
export function FavoriteStar({ size = 16 }: FavoriteStarProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="var(--sl-warning-300)"
      aria-hidden="true"
      style={{ flexShrink: 0, display: 'block' }}
    >
      <path d="M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.563.563 0 0 1 .32-.988l5.519-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z" />
    </svg>
  );
}
