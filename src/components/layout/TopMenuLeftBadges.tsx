import type { PrototypeToggle } from '../../modules/admin/treinamento/course/prototype/usePrototypeToggle';
import { PrototypeStatePill } from '../../modules/admin/treinamento/course/prototype/PrototypeStatePill';
import { RoleViewBadge } from './RoleViewBadge';
import styles from './TopMenuLeftBadges.module.css';

export interface TopMenuLeftBadgesProps {
  /** "Administrador" / "Colaborador" / etc · vem de `profileInfo.label`. */
  roleLabel: string;
  prototype: PrototypeToggle;
}

/**
 * Conteúdo do `leftAction` do TopMenu · o selo de papel (sempre visível) e o
 * selo de estado do protótipo lado a lado, dentro do mesmo botão de 24px.
 * Cresce pra esquerda a partir da borda direita do botão, como o selo sozinho
 * já fazia, só que agora com os dois.
 */
export function TopMenuLeftBadges({ roleLabel, prototype }: TopMenuLeftBadgesProps) {
  return (
    <div className={styles.row}>
      <RoleViewBadge label={roleLabel} />
      <PrototypeStatePill fill={prototype.fill} label={prototype.label} />
    </div>
  );
}
