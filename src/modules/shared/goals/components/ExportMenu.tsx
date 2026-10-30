import { Button, DropdownMenu, Icon, type DropdownMenuItem, type IconName } from '@smartleader/ui';
import styles from './ExportMenu.module.css';

interface Entry {
  id: string;
  label: string;
  icon: IconName;
  /** Relatórios com colunas configuráveis · o ícone de ajuste à direita vem da
   *  tela real, onde abre a escolha de colunas antes de exportar. */
  configurable?: boolean;
}

/* Opções do Exportar da tela real de Metas, na ordem de lá. Inertes neste
   protótipo: clicar só fecha o menu. Não entram `disabled` de propósito · todos
   os itens do Exportar têm o mesmo ícone e a mesma cor de ícone e texto, e o
   "Relatório de importação de metas" não pode se destacar dos demais. (Item
   `disabled` do DS usa `--sl-text-disabled`, que o Nutshell não carrega · ver
   `.sml-ui-pending/2026-10-09-text-disabled-token.md`.) */
const PRODUCTION_ENTRIES: Entry[] = [
  { id: 'pdf', label: 'PDF', icon: 'file-06' },
  { id: 'analytical', label: 'Relatório Analítico', icon: 'file-06', configurable: true },
  { id: 'simplified', label: 'Relatório Simplificado', icon: 'file-06', configurable: true },
  { id: 'import-template', label: 'Modelo de importação', icon: 'file-06' },
  { id: 'consolidated', label: 'Relatório Consolidado', icon: 'file-06' },
  { id: 'acceptance', label: 'Relatório de Aceite de Metas', icon: 'file-06' },
  { id: 'log', label: 'Relatório de Log de Metas', icon: 'file-06' },
];

export interface ExportMenuProps {
  /** "Relatório de importação de metas" · abre o histórico de cargas em modal. */
  onOpenImportReport: () => void;
  /** O relatório de importação é de quem pode importar · só Administrador. */
  showImportReport: boolean;
}

/**
 * Menu do botão "Exportar" da lista de metas.
 *
 * Reproduz as opções da tela real e acrescenta **Relatório de importação de metas**, o
 * histórico das cargas em massa (mesma UI da aba Gerenciamento → Relatórios da
 * v1), aberto num modal. É a única opção funcional do protótipo.
 *
 * `DropdownMenu` do DS: o item não tem slot de ícone à direita, então o ícone de
 * ajuste dos relatórios configuráveis entra dentro do rótulo (composição, sem
 * mexer no estilo do componente).
 */
export function ExportMenu({ onOpenImportReport, showImportReport }: ExportMenuProps) {
  const items: DropdownMenuItem[] = PRODUCTION_ENTRIES.map((entry) => ({
    id: entry.id,
    label: entry.configurable ? (
      <span className={styles.label}>
        {entry.label}
        <Icon name="sliders-04" size={16} className={styles.trailing} aria-hidden="true" />
      </span>
    ) : (
      entry.label
    ),
    icon: <Icon name={entry.icon} size={16} />,
  }));

  if (showImportReport) {
    items.push(
      { type: 'separator' },
      {
        id: 'import-report',
        label: 'Relatório de importação de metas',
        icon: <Icon name="file-06" size={16} />,
        onSelect: onOpenImportReport,
      },
    );
  }

  return (
    <DropdownMenu
      placement="bottom-end"
      items={items}
      trigger={
        <Button variant="secondary" iconLeading={<Icon name="download-01" size={20} />}>
          Exportar
        </Button>
      }
    />
  );
}
