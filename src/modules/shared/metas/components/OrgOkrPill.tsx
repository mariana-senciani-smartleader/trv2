import { Globe } from 'lucide-react';
import styles from '../styles/kr.module.css';

export default function OrgOkrPill() {
  return (
    <span className={styles.orgPill}>
      <Globe size={14} strokeWidth={2} aria-hidden="true" />
      OKRs DA ORGANIZAÇÃO
    </span>
  );
}
