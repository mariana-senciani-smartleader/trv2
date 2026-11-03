import type { ProfileRole } from '../../../../../contexts/ProfileContext';
import type { Badge } from '../data/badges';

/** Regra da restrição · emblema restrito só aparece e só é concedido por Administrador. */
export function canUseBadge(badge: Badge, profile: ProfileRole): boolean {
  return !badge.adminOnly || profile === 'admin' || profile === 'superadmin';
}

/** Emblemas que o perfil pode conceder num feedback. */
export function badgesForProfile(list: readonly Badge[], profile: ProfileRole): Badge[] {
  return list.filter((badge) => canUseBadge(badge, profile));
}
