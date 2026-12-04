import type { PrototypeToggle } from '../../modules/admin/treinamento/course/prototype/usePrototypeToggle';
import { PrototypeStatePill } from '../../modules/admin/treinamento/course/prototype/PrototypeStatePill';
import { RoleViewBadge } from './RoleViewBadge';
import styles from './TopMenuLeftBadges.module.css';

export interface TopMenuLeftBadgesProps {
  /** "Administrador" / "Colaborador" / etc · vem de `profileInfo.label`. */
  roleLabel: string;
  /** Troca o perfil ao clicar no selo de papel · torna o selo um controle. */
  onRoleToggle?: () => void;
  /** Tooltip/aria do selo de papel clicável · ex: "Trocar para Colaborador". */
  roleActionHint?: string;
  prototype: PrototypeToggle;
}

/**
 * Conteúdo do `leftAction` do TopMenu · o selo de papel (controle de perfil) e
 * o selo de estado do protótipo lado a lado, dentro do mesmo botão de 24px.
 * Cresce pra esquerda a partir da borda direita do botão, como o selo sozinho
 * já fazia, só que agora com os dois. São os controles do protótipo que ficam
 * sempre visíveis, independentes da DevFloatingBar (que pode sumir no deploy).
 */
export function TopMenuLeftBadges({
  roleLabel,
  onRoleToggle,
  roleActionHint,
  prototype,
}: TopMenuLeftBadgesProps) {
  return (
    <div className={styles.row}>
      <RoleViewBadge label={roleLabel} onToggle={onRoleToggle} actionHint={roleActionHint} />
      <PrototypeStatePill fill={prototype.fill} label={prototype.label} />
    </div>
  );
}
