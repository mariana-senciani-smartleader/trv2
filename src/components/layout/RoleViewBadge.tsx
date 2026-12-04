import styles from './RoleViewBadge.module.css';

export interface RoleViewBadgeProps {
  label: string;
  /**
   * Quando presente, o selo vira um CONTROLE: clicar executa a ação (trocar o
   * perfil). Sem ele, o selo continua só leitura.
   *
   * Por quê: no deploy do protótipo a DevFloatingBar (onde fica a troca de
   * perfil) pode não aparecer, e aí o espectador fica sem como alternar entre
   * Administrador e Colaborador. Com o selo clicável, o controle está sempre no
   * TopMenu, independente da barra de dev.
   */
  onToggle?: () => void;
  /** Tooltip/aria quando clicável · ex: "Trocar para Colaborador". */
  actionHint?: string;
}

/**
 * Selo "você está vendo como X" no TopMenu · ao lado do selo de estado do
 * protótipo (`PrototypeStatePill`), dentro do `TopMenuLeftBadges`. Só leitura
 * por padrão; com `onToggle` vira um controle de troca de perfil.
 */
export function RoleViewBadge({ label, onToggle, actionHint }: RoleViewBadgeProps) {
  if (!onToggle) {
    return (
      <span className={styles.badge} aria-hidden="true">
        {label}
      </span>
    );
  }

  /* `stopPropagation` · o selo mora dentro do mesmo botão do `leftAction` (o DS
     só aceita um elemento ali), que tem o toggle do estado do protótipo. Sem
     parar o evento, clicar/teclar aqui também dispararia aquele toggle. É uma
     afordância de protótipo/demo. */
  const fire = (event: { stopPropagation: () => void }) => {
    event.stopPropagation();
    onToggle();
  };

  return (
    <span
      className={`${styles.badge} ${styles.clickable}`}
      role="button"
      tabIndex={0}
      title={actionHint}
      aria-label={actionHint}
      onClick={fire}
      onKeyDown={(event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        fire(event);
      }}
    >
      {label}
    </span>
  );
}
