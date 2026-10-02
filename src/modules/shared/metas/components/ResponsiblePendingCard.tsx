import { useState } from 'react';
import { Button } from '@smartleader/ui';
import { AlertTriangle } from 'lucide-react';
import type { ResponsibleEntry } from '../logic/overview';
import PersonIdentity from './PersonIdentity';
import styles from '../styles/overview.module.css';

interface ResponsiblePendingCardProps {
  entry: ResponsibleEntry;
  onDetail: () => void;
}

export default function ResponsiblePendingCard({
  entry,
  onDetail,
}: ResponsiblePendingCardProps) {
  const { name, days, count } = entry;
  const isLate = days > 14;
  /* Ênfase por hover · botão ÚNICO na linha, então um degrau resolve: nasce `secondary` e
     vira `primary` no card sob o cursor. O degrau intermediário (`secondary-color`) fica
     pra lista de KRs sem atualização, que tem dois botões lado a lado e precisa desambiguar
     qual deles o ponteiro vai preencher. `onFocus`/`onBlur` borbulham (focusin/focusout) ·
     o teclado ganha o mesmo realce que o mouse. */
  const [active, setActive] = useState(false);

  return (
    <div
      className={styles.responsibleCard}
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => setActive(false)}
      onFocus={() => setActive(true)}
      onBlur={() => setActive(false)}
    >
      {/* Identidade à esquerda · nome com CARGO e SETOR embaixo (era `Gestor · <nome>`).
          A pergunta da linha é "quem está devendo check-in", e o cargo é o que situa a
          pessoa · gestor aqui nem é único (a linha é consolidada e os KRs podem vir de OKRs
          diferentes). Quem responde "a quem ela reporta" é o tooltip do líder direto, dentro
          do `PersonIdentity`. */}
      <div className={styles.responsibleInfo}>
        {/* `sm` (avatar 32px) · a linha é o item mais denso da Overview e o `xs` de 24px
            ficava miúdo ao lado do nome em duas linhas. Sobe o nome pra `text-sm` junto (é o
            que a variante do `PersonIdentity` faz), que era o tamanho original deste card. */}
        <PersonIdentity name={name} size="sm" />
      </div>
      <span
        className={`${styles.daysBadge} ${isLate ? styles.daysBadgeLate : ''} ${styles.responsibleDays}`}
      >
        <AlertTriangle size={14} strokeWidth={2.2} aria-hidden="true" />
        {days} {days === 1 ? 'dia' : 'dias'} sem atualização
      </span>
      <div className={styles.responsibleRight}>
        <span className={styles.responsibleCount}>
          {count} {count === 1 ? 'KR' : 'KRs'}
        </span>
        {/* "Visualizar" e não "Detalhes" · aqui a ação abre a LISTA de KRs pendentes
            do responsável, não o detalhe de um KR. O "Detalhes" fica pro card de KR,
            que é onde existe um objeto único pra detalhar. */}
        <Button variant={active ? 'primary' : 'secondary'} size="sm" onClick={onDetail}>
          Visualizar
        </Button>
      </div>
    </div>
  );
}
