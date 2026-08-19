import { useState } from 'react';
import { Avatar, Button, Tag } from '@smartleader/ui';
import { AlertTriangle } from 'lucide-react';
import type { ResponsibleEntry } from '../logic/overview';
import { getAvatarUrl } from '../logic/avatars';
import { getInitials } from '../logic/format';
import styles from '../styles/overview.module.css';

interface ResponsiblePendingCardProps {
  entry: ResponsibleEntry;
  onDetail: () => void;
}

export default function ResponsiblePendingCard({ entry, onDetail }: ResponsiblePendingCardProps) {
  const { name, teamLabel, manager, days, count } = entry;
  const isLate = days > 14;
  /* Identidade fica toda à ESQUERDA · avatar colado no nome do responsável e, na
     linha de baixo, o gestor + a badge do setor. O stack de avatares que ficava
     à direita saiu: repetia o responsável (já nomeado na linha) e escondia o
     gestor atrás de tooltip. */
  const showManager = !!manager && manager !== name;
  /* Ênfase por card · o CTA nasce secundário e só vira primary no card sob o
     cursor (mesma regra do Check-in no modal de responsável). Numa lista de 4
     cards, quatro botões azuis competiriam e nenhum leria como "a ação daqui".
     `onFocus`/`onBlur` borbulham (focusin/focusout) · o teclado ganha o mesmo
     realce que o mouse. */
  const [active, setActive] = useState(false);

  return (
    <div
      className={styles.responsibleCard}
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => setActive(false)}
      onFocus={() => setActive(true)}
      onBlur={() => setActive(false)}
    >
      <div className={styles.responsibleInfo}>
        <Avatar
          size="sm"
          src={getAvatarUrl(name)}
          initials={getInitials(name)}
          alt={name}
        />
        <div className={styles.responsibleIdentity}>
          <p className={styles.responsibleName}>{name}</p>
          <div className={styles.responsibleSubline}>
            {showManager && (
              <span className={styles.responsibleManager}>Gestor · {manager}</span>
            )}
            {/* Badge brand pra QUALQUER setor (inclusive "Organização") · a variante
                purple do Tag do DS depende de `--sl-violet-50/700`, tokens que não
                existem no Nutshell: o chip saía sem fundo, virando texto solto ao
                lado do gestor. */}
            {teamLabel && (
              <Tag size="sm" color="brand">
                {teamLabel}
              </Tag>
            )}
          </div>
        </div>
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
        <Button variant={active ? 'primary' : 'secondary'} size="sm" onClick={onDetail}>
          Detalhe
        </Button>
      </div>
    </div>
  );
}
