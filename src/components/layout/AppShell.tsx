import { type ReactNode } from 'react';
import TopMenu from './TopMenu';
import SideMenu from './SideMenu';
import { SubHeader } from '@smartleader/ui';
import type { LinkedAccount } from '../../contexts/LinkedAccountsContext';
import styles from './AppShell.module.css';

interface TabItem {
  label: string;
  active?: boolean;
}

interface AppShellProps {
  children: ReactNode;
  subHeaderVariant?: 'tabs' | 'search' | 'none';
  tabs?: TabItem[];
  onSwitchStart?: (account: LinkedAccount) => void;
}

export default function AppShell({
  children,
  subHeaderVariant = 'none',
  tabs,
  onSwitchStart,
}: AppShellProps) {
  return (
    <div className={styles.shell}>
      <TopMenu onSwitchStart={onSwitchStart} />
      <div className={styles.body}>
        <SideMenu />
        <div className={styles.main}>
          <SubHeader variant={subHeaderVariant} tabs={tabs} />
          <div className={styles.content}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
