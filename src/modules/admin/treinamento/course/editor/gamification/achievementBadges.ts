/** Catálogo dos emblemas de conquista · o desenho vive em `AchievementBadge.tsx`. */
export interface AchievementBadgeDef {
  id: string;
  label: string;
  /** Frase do desafio · ajuda a escolher o emblema na hora de criar. */
  challenge: string;
  from: string;
  to: string;
  ring: string;
}

export const ACHIEVEMENT_BADGES: AchievementBadgeDef[] = [
  { id: 'rocket', label: 'Decolagem', challenge: 'Para quem começa forte', from: '#60a5fa', to: '#4338ca', ring: '#93c5fd' },
  { id: 'trophy', label: 'Troféu', challenge: 'Para quem conclui o curso', from: '#fbbf24', to: '#d97706', ring: '#fde68a' },
  { id: 'star', label: 'Destaque', challenge: 'Para quem gabarita o quiz', from: '#facc15', to: '#ea580c', ring: '#fef08a' },
  { id: 'flame', label: 'Sequência', challenge: 'Para quem não perde um dia', from: '#fb923c', to: '#dc2626', ring: '#fed7aa' },
  { id: 'target', label: 'Na mira', challenge: 'Para quem acerta de primeira', from: '#34d399', to: '#0f766e', ring: '#a7f3d0' },
  { id: 'lightbulb', label: 'Eureka', challenge: 'Para quem domina o conteúdo', from: '#a78bfa', to: '#6d28d9', ring: '#ddd6fe' },
  { id: 'shield', label: 'Guardião', challenge: 'Para os treinamentos obrigatórios', from: '#38bdf8', to: '#1d4ed8', ring: '#bae6fd' },
  { id: 'crown', label: 'Lenda', challenge: 'Para quem completa a trilha inteira', from: '#f472b6', to: '#9d174d', ring: '#fbcfe8' },
];

export function badgeDef(id: string): AchievementBadgeDef {
  return ACHIEVEMENT_BADGES.find((badge) => badge.id === id) ?? ACHIEVEMENT_BADGES[1];
}

export function badgeLabel(id: string): string {
  return badgeDef(id).label;
}
