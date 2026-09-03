import { forwardRef, useMemo } from 'react';
import { Button, DropdownMenu, Icon, type DropdownMenuItem, type IconName } from '@smartleader/ui';
import { useProfile } from '../../../../hooks/useProfile';
import styles from './ManageMenu.module.css';

/** Item do menu que não depende de perfil. */
interface StaticEntry {
  id: string;
  label: string;
  icon: IconName;
}

/* Itens existentes da tela de Metas · inertes neste protótipo. A ordem é a da
   tela real, e "Inserir metas em massa" entra entre `action-plans` e
   `automated-update`. */
const ENTRIES_BEFORE: StaticEntry[] = [
  { id: 'weights', label: 'Pesos e descrições', icon: 'scales-02' },
  { id: 'action-plans', label: 'Planos de ação', icon: 'clock' },
];

const ENTRIES_AFTER: StaticEntry[] = [
  { id: 'automated-update', label: 'Atualização automatizada', icon: 'refresh-cw-01' },
  { id: 'confidence-levels', label: 'Gerenciar Níveis de confiança', icon: 'target-04' },
  { id: 'measurement-units', label: 'Gerenciar unidades de medida', icon: 'globe-01' },
  { id: 'value-lists', label: 'Gerenciar lista de valores', icon: 'list' },
  { id: 'settings', label: 'Configurações', icon: 'settings-01' },
];

export interface ManageMenuProps {
  /** Abre o modal de importação em massa · única ação funcional do menu. */
  onBulkImport: () => void;
  /** Pulso azul chamando atenção pro ponto de entrada do fluxo. */
  highlight?: boolean;
}

/**
 * Menu do botão "Gerenciar" da lista de metas.
 *
 * Usa o `DropdownMenu` do DS, que já entrega o contrato de menu ARIA: setas,
 * Home/End, Enter, Esc devolvendo o foco ao trigger, `role="menu"` /
 * `role="menuitem"` e painel em portal.
 *
 * VISIBILIDADE · "Inserir metas em massa" só é renderizado para Administrador.
 * Os DoDs dizem que os demais perfis "não visualizam" a opção, então é ocultar,
 * não desabilitar: item desabilitado ainda revela que a funcionalidade existe.
 * Isto NÃO substitui o bloqueio no backend · esconder no front é conveniência de
 * interface, e a autorização de verdade tem que ser verificada no servidor.
 */
export const ManageMenu = forwardRef<HTMLDivElement, ManageMenuProps>(function ManageMenu(
  { onBulkImport, highlight = false },
  ref,
) {
  const { currentProfile } = useProfile();
  const isAdmin = currentProfile === 'admin';

  const items = useMemo<DropdownMenuItem[]>(() => {
    /* Starter point · os itens vizinhos entram DESABILITADOS (cinza) de
       propósito, pra destacar "Inserir metas em massa" como o único caminho
       ativo do protótipo. Não é o comportamento de produção · na tela real
       esses itens funcionam.
       O `disabled` do DropdownMenu dá o comportamento não-interativo (cursor
       not-allowed, fora do foco por teclado), mas a COR cinza vem daqui: o DS
       pinta o item disabled com `var(--sl-text-disabled)`, token que não existe
       neste tema · sem valor, o item herda quase-preto. Então tingimos o nosso
       próprio conteúdo (label + ícone) de cinza · sem override do pacote
       (invariante #12). Registrado em
       `.sml-ui-pending/2026-09-01-text-disabled-token-ausente.md`. */
    const toItem = (entry: StaticEntry): DropdownMenuItem => ({
      id: entry.id,
      label: <span className={styles.mutedItem}>{entry.label}</span>,
      icon: (
        <span className={styles.mutedItem}>
          <Icon name={entry.icon} size={18} />
        </span>
      ),
      disabled: true,
    });

    const bulkImport: DropdownMenuItem[] = isAdmin
      ? [
          {
            id: 'bulk-import',
            label: 'Inserir metas em massa',
            icon: <Icon name="upload-01" size={18} />,
            onSelect: onBulkImport,
          },
        ]
      : [];

    return [...ENTRIES_BEFORE.map(toItem), ...bulkImport, ...ENTRIES_AFTER.map(toItem)];
  }, [isAdmin, onBulkImport]);

  return (
    /* O wrapper existe por dois motivos: ancorar o pulso e dar um nó de DOM pra
       devolver o foco ao botão depois que o modal fecha · o `Button` do DS não
       encaminha ref. */
    <div ref={ref} className={styles.wrapper} data-highlight={highlight || undefined}>
      <DropdownMenu
        placement="bottom-end"
        items={items}
        trigger={
          <Button variant="secondary" iconLeading={<Icon name="sliders-02" size={20} />}>
            Gerenciar
          </Button>
        }
      />
    </div>
  );
});
