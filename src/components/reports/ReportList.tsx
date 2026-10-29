import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Badge, Icon, type IconName } from '@smartleader/ui';
import styles from './ReportList.module.css';

export interface ReportListItem {
  id: string;
  title: string;
  icon: IconName;
  /** Rota do relatório · sem rota nem ação, a linha aparece como "Em breve" e não é clicável. */
  to?: string;
  /** Ação no lugar da rota (ex.: gerar o arquivo direto, sem tela) · a linha vira botão. */
  onSelect?: () => void;
}

interface ReportListProps {
  items: ReportListItem[];
  /**
   * `sm` = linha de 40px com texto sm (lista de relatórios das Pesquisas, print do
   * e-NPS) · `md` = 12px × 16px de respiro com texto md (lista do Feedback, `Reports.vue`).
   */
  size?: 'sm' | 'md';
  className?: string;
}

function RowContent({ item, available }: { item: ReportListItem; available: boolean }): ReactNode {
  return (
    <>
      <span className={styles.icon} aria-hidden="true">
        <Icon name={item.icon} variant="duo" size={16} />
      </span>
      <span className={styles.label}>{item.title}</span>
      {available ? (
        <span className={styles.chevron} aria-hidden="true">
          <Icon name="chevron-right" size={20} />
        </span>
      ) : (
        <Badge color="gray" type="pill-color" size="sm">
          Em breve
        </Badge>
      )}
    </>
  );
}

/**
 * Lista de relatórios de um módulo (linhas "Card list simple" do DS 4.0, ainda sem
 * componente no pacote). Usada pela aba Relatórios das Pesquisas e do Feedback.
 * Relatório com tela abre pela rota; o que só gera arquivo dispara `onSelect`;
 * o que ainda não foi migrado aparece como "Em breve", sem ação.
 */
export function ReportList({ items, size = 'sm', className }: ReportListProps) {
  return (
    <ul className={[styles.list, className].filter(Boolean).join(' ')} data-size={size}>
      {items.map((item) => (
        <li key={item.id}>
          {item.to ? (
            <Link to={item.to} className={styles.row}>
              <RowContent item={item} available />
            </Link>
          ) : item.onSelect ? (
            <button type="button" className={styles.row} onClick={item.onSelect}>
              <RowContent item={item} available />
            </button>
          ) : (
            <div className={`${styles.row} ${styles.rowDisabled}`} aria-disabled="true">
              <RowContent item={item} available={false} />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
