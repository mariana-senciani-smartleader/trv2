import { useState } from 'react';
import { Button, Icon, Input, Modal } from '@smartleader/ui';
import { AchievementBadge } from '../gamification/AchievementBadge';
import { ACHIEVEMENT_BADGES, badgeDef } from '../gamification/achievementBadges';
import { newId } from '../../data/seed';
import type { Achievement } from '../../types';
import styles from './modals.module.css';

export interface AchievementModalProps {
  onClose: () => void;
  onSave: (achievement: Achievement) => void;
}

/**
 * "Adicionar nova conquista" · nome, percentual de conclusão, pontuação e emblema.
 *
 * Duas colunas: o cadastro à esquerda, o catálogo de emblemas à direita. Em
 * coluna única a grade de oito emblemas empurrava o formulário pra fora da
 * primeira dobra e o modal ficava alto e estreito feito tela de celular.
 */
export function AchievementModal({ onClose, onSave }: AchievementModalProps) {
  const [name, setName] = useState('');
  const [completionPct, setCompletionPct] = useState('100');
  const [points, setPoints] = useState('50');
  const [badgeId, setBadgeId] = useState(ACHIEVEMENT_BADGES[0].id);
  const [submitted, setSubmitted] = useState(false);

  const save = () => {
    setSubmitted(true);
    if (!name.trim()) return;
    onSave({
      id: newId('achievement'),
      name: name.trim(),
      completionPct: Math.min(100, Math.max(0, Number(completionPct) || 0)),
      points: Math.max(0, Number(points) || 0),
      badgeId,
    });
  };

  const escolhido = badgeDef(badgeId);

  return (
    <Modal
      open
      onClose={onClose}
      title="Adicionar nova conquista"
      subtitle="Desbloqueada quando o colaborador atinge o percentual de conclusão."
      size="xl"
      /* 960 em vez dos 720 do `xl` · é o que faz os oito emblemas caberem em
         duas fileiras de quatro ao lado do formulário. Mais estreito que isso,
         o catálogo vira três fileiras e o modal volta a crescer pra baixo. */
      maxWidth={960}
      featuredIcon={<Icon name="award-01" size={24} />}
      headerType="horizontalLeftAligned"
      divider
      /* O corpo é que rola · sem isso a grade de emblemas empurra o modal
         inteiro e a barra de rolagem sai pra fora do cartão. */
      maxHeight="viewport"
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={save}>
            Adicionar
          </Button>
        </>
      }
    >
      <div className={styles.achievementLayout}>
        <div className={`${styles.stack} ${styles.achievementForm}`}>
          <Input
            id="achievement-name"
            label="Nome"
            required
            placeholder="Ex.: Mestre da IA"
            error={submitted && !name.trim() ? 'Dê um nome à conquista.' : undefined}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <div className={styles.row}>
            <div className={styles.grow}>
              <Input
                id="achievement-pct"
                label="Conclusão"
                type="number"
                min={0}
                max={100}
                suffix="%"
                value={completionPct}
                onChange={(event) => setCompletionPct(event.target.value)}
              />
            </div>
            <div className={styles.grow}>
              <Input
                id="achievement-points"
                label="Pontuação"
                type="number"
                min={0}
                suffix="pts"
                value={points}
                onChange={(event) => setPoints(event.target.value)}
              />
            </div>
          </div>

          {/* Prévia · mostra de uma vez o que o colaborador vai receber, que é
              o que amarra as duas colunas uma na outra. */}
          <div className={styles.achievementPreview}>
            <AchievementBadge badgeId={badgeId} size={64} />
            <div className={styles.achievementPreviewText}>
              <span className={styles.badgeName}>{name.trim() || escolhido.label}</span>
              <span className={styles.badgeChallenge}>
                Desbloqueia aos {Math.min(100, Math.max(0, Number(completionPct) || 0))}% ·{' '}
                {Math.max(0, Number(points) || 0)} pts
              </span>
            </div>
          </div>
        </div>

        <div className={styles.badgeCatalog}>
          <p className={styles.sectionLabel}>Emblema</p>
          <div className={styles.badgeGrid} role="radiogroup" aria-label="Emblema">
            {ACHIEVEMENT_BADGES.map((badge) => (
              <button
                key={badge.id}
                type="button"
                role="radio"
                aria-checked={badgeId === badge.id}
                className={styles.badgeOption}
                onClick={() => setBadgeId(badge.id)}
              >
                <AchievementBadge badgeId={badge.id} size={48} />
                <span className={styles.badgeName}>{badge.label}</span>
                <span className={styles.badgeChallenge}>{badge.challenge}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}
