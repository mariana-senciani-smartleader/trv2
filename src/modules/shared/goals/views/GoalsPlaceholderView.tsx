import type { ReactNode } from 'react';
import { EmptyState, Icon, type IconName } from '@smartleader/ui';
import { GoalsSubHeader } from '../components/GoalsSubHeader';
import styles from './GoalsListView.module.css';

interface GoalsPlaceholderViewProps {
  icon: IconName;
  title: string;
  subtitle: string;
  /** Dentro das abas Lista · Ciclos · Pendências (aba Metas de nível 1). */
  withSubTabs?: boolean;
}

/** Aba sem tela neste PR · a rota existe pra a navegação ser real, e o conteúdo
 *  chega pelos PRs donos de cada tela (#80 Plano de metas, #22 OKRs). */
export function GoalsPlaceholderView({ icon, title, subtitle, withSubTabs = false }: GoalsPlaceholderViewProps) {
  const content: ReactNode = (
    <div className={styles.placeholder}>
      <EmptyState icon={<Icon name={icon} size={24} />} title={title} subtitle={subtitle} />
    </div>
  );

  return <div className={styles.body}>{withSubTabs ? <GoalsSubHeader>{content}</GoalsSubHeader> : content}</div>;
}
