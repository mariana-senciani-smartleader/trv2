/**
 * Duração das atividades · o SML grava em três campos (horas, minutos,
 * segundos); o editor mostra um campo único `HH:MM:SS` com o mesmo valor.
 * TS puro · copia no port.
 */

export const EMPTY_DURATION = '00:00:00';

/** Atalhos de preenchimento do campo de duração. */
export const DURATION_PRESETS: { label: string; value: string }[] = [
  { label: '15 min', value: '00:15:00' },
  { label: '30 min', value: '00:30:00' },
  { label: '1 h', value: '01:00:00' },
];

const pad = (value: number) => String(value).padStart(2, '0');

/**
 * Converte o texto do campo em segundos. Aceita `HH:MM:SS`, `MM:SS` ou só
 * minutos (`45`). Minuto e segundo acima de 59 são inválidos · `null`.
 */
export function parseDuration(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return 0;
  if (!/^\d{1,3}(:\d{1,2}){0,2}$/.test(trimmed)) return null;
  const parts = trimmed.split(':').map(Number);
  if (parts.length === 1) return parts[0] * 60;
  const [hours, minutes, seconds] = parts.length === 3 ? parts : [0, parts[0], parts[1]];
  if (minutes > 59 || seconds > 59) return null;
  return hours * 3600 + minutes * 60 + seconds;
}

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

/** Normaliza o que foi digitado · `null` quando não dá pra interpretar. */
export function normalizeDuration(value: string): string | null {
  const seconds = parseDuration(value);
  return seconds === null ? null : formatDuration(seconds);
}

export function sumDurations(values: string[]): string {
  return formatDuration(values.reduce((total, value) => total + (parseDuration(value) ?? 0), 0));
}

/**
 * Rótulo curto pro catálogo da Universidade (`"2h 29min"`, `"45min"`), no
 * formato que o filtro de duração da lista de Conteúdos já entende.
 */
export function catalogDurationLabel(totalSeconds: number): string {
  const minutes = Math.round(totalSeconds / 60);
  if (minutes <= 0) return '—';
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return `${rest}min`;
  return rest ? `${hours}h ${rest}min` : `${hours}h`;
}
