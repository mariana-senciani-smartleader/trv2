import { type ReactNode } from 'react';
import TopMenu from './TopMenu';
import SideMenu from './SideMenu';
import SubHeader from './SubHeader';
import styles from './AppShell.module.css';

interface TabItem {
  label: string;
  active?: boolean;
}

interface AppShellProps {
  children: ReactNode;
  subHeaderVariant?: 'tabs' | 'search' | 'none';
  tabs?: TabItem[];
}

export default function AppShell({
  children,
  subHeaderVariant = 'none',
  tabs,
}: AppShellProps) {
  return (
    <div className={styles.shell}>
      <TopMenu />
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
