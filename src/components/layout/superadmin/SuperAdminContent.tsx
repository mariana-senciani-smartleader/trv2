import type { ReactNode } from 'react';
import styles from './SuperAdminContent.module.css';

interface SuperAdminContentProps {
  children: ReactNode;
}

export default function SuperAdminContent({ children }: SuperAdminContentProps) {
  return (
    <main className={styles.content}>
      <div className={styles.inner}>{children}</div>
    </main>
  );
}
