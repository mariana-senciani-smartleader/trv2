import { Users } from 'lucide-react';
import styles from '../styles/kr.module.css';

export default function TeamOkrPill() {
  return (
    <span className={styles.teamPill}>
      <Users size={14} strokeWidth={2} aria-hidden="true" />
      OKRs de Time
    </span>
  );
}
