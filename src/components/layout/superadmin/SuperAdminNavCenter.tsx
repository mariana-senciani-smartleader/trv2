import type { NavItemData } from '../../../config/navigation/types';
import styles from './SuperAdminNavCenter.module.css';

interface SuperAdminNavCenterProps {
  items: NavItemData[];
  activeId: string;
  onNavigate: (id: string) => void;
}

export default function SuperAdminNavCenter({
  items,
  activeId,
  onNavigate,
}: SuperAdminNavCenterProps) {
  return (
    <nav className={styles.nav} aria-label="Navegação Super Admin">
      {items.map((item) => {
        const isActive = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            className={`${styles.item} ${isActive ? styles.active : ''}`}
            onClick={() => onNavigate(item.id)}
            aria-current={isActive ? 'page' : undefined}
          >
            {item.label}
            {isActive && <span className={styles.activeBar} aria-hidden="true" />}
          </button>
        );
      })}
    </nav>
  );
}
