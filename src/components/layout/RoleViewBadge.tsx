import styles from './RoleViewBadge.module.css';

export interface RoleViewBadgeProps {
  label: string;
}

/**
 * Selo "você está vendo como X" no TopMenu · ao lado do selo de estado do
 * protótipo (`PrototypeStatePill`), dentro do `TopMenuLeftBadges`.
 *
 * Por quê: no deploy do protótipo a `DevFloatingBar` (troca de perfil) pode
 * ficar fechada ou, em builds futuros, sumir de vez · sem ela quem vê o link
 * não tem como saber se está olhando a visão de Administrador ou Colaborador.
 * Este selo é só leitura e sempre visível, independente da barra de dev.
 */
export function RoleViewBadge({ label }: RoleViewBadgeProps) {
  /* `stopPropagation` · o selo mora dentro do mesmo botão clicável do
     `PrototypeStatePill` (o `leftAction` do TopMenu só aceita um elemento).
     Sem isso, clicar no texto do papel também dispararia o toggle do estado
     do protótipo e navegaria pra outra tela · efeito colateral que não faz
     sentido pra um selo que é só informativo. */
  return (
    <span
      className={styles.badge}
      onClick={(event) => event.stopPropagation()}
      aria-hidden="true"
    >
      {label}
    </span>
  );
}
