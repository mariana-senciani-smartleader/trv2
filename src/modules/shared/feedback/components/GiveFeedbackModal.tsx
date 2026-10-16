import { useState } from 'react';
import { Button, Modal, Select } from '@smartleader/ui';
import { Lock } from 'lucide-react';
import { useProfile } from '../../../../hooks/useProfile';
import { badgesForProfile, canUseBadge, useBadges } from '../data/badges';
import { PEOPLE, giveFeedback } from '../data/feedbacks';
import { BadgeArt } from './BadgeArt';
import styles from './GiveFeedbackModal.module.css';

const PEOPLE_OPTIONS = PEOPLE.map((person) => ({
  value: person.id,
  label: person.name,
  searchText: `${person.name} ${person.role}`,
}));

/**
 * Oferecer feedback · o seletor de emblema só lista o que o perfil pode conceder.
 * Emblema restrito não aparece pra líder nem colaborador; o Salvar revalida a
 * regra, como o backend faria.
 */
export function GiveFeedbackModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { currentProfile } = useProfile();
  const available = badgesForProfile(useBadges(), currentProfile);
  const [personId, setPersonId] = useState('');
  const [message, setMessage] = useState('');
  const [badgeId, setBadgeId] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const selected = available.find((badge) => badge.id === badgeId) ?? null;
  const personError = submitted && !personId ? 'Selecione quem recebe o feedback.' : undefined;
  const messageError = submitted && !message.trim();

  function handleSend() {
    setSubmitted(true);
    if (!personId || !message.trim()) return;
    if (selected && !canUseBadge(selected, currentProfile)) return;
    giveFeedback({ personId, message: message.trim(), badgeId: selected?.id ?? null });
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title="Oferecer feedback"
      divider
      actionsType="horizontalRight"
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={handleSend}>
            Enviar feedback
          </Button>
        </>
      }
    >
      <div className={styles.body}>
        <Select
          id="feedback-person"
          label="Para"
          required
          searchable
          placeholder="Selecione o colaborador"
          options={PEOPLE_OPTIONS}
          value={personId}
          error={personError}
          onChange={setPersonId}
        />

        <label className={styles.field}>
          <span className={styles.label}>Mensagem</span>
          <textarea
            className={styles.textarea}
            rows={4}
            placeholder="Descreva o comportamento observado e o impacto dele."
            value={message}
            data-invalid={messageError || undefined}
            onChange={(e) => setMessage(e.target.value)}
          />
          {messageError && <span className={styles.error}>Escreva a mensagem do feedback.</span>}
        </label>

        <div className={styles.field}>
          <span className={styles.label} id="feedback-badge-label">
            Emblema (opcional)
          </span>
          <div className={styles.badgeGrid} role="radiogroup" aria-labelledby="feedback-badge-label">
            {available.map((badge) => (
              <button
                key={badge.id}
                type="button"
                role="radio"
                aria-checked={badgeId === badge.id}
                className={styles.badgeOption}
                onClick={() => setBadgeId(badgeId === badge.id ? null : badge.id)}
              >
                {badge.adminOnly && (
                  <span className={styles.lock} title="Restrito a administradores">
                    <Lock size={12} aria-label="Restrito a administradores" />
                  </span>
                )}
                <BadgeArt artwork={badge.artwork} imageUrl={badge.imageUrl} />
                <span className={styles.badgeName}>{badge.name}</span>
                <span className={styles.badgePoints}>{badge.points} pontos</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}
