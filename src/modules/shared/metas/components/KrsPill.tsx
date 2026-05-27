import { KeyRound } from 'lucide-react';
import styles from '../styles/kr.module.css';

interface KrsPillProps {
  /* Quando o KR vive dentro de um OKR de Time · paleta roxa em vez de azul */
  team?: boolean;
}

export default function KrsPill({ team = false }: KrsPillProps) {
  return (
    <span className={`${styles.krsPill} ${team ? styles.krsPillTeam : ''}`.trim()}>
      <KeyRound size={14} strokeWidth={2} aria-hidden="true" />
      KRs
    </span>
  );
}
