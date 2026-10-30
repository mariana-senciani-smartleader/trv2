import { useState } from 'react';
import { Button, Checkbox, Icon, Modal, RadioGroup, Select, Tag, Textarea } from '@smartleader/ui';
import { useProfile } from '../../../../../hooks/useProfile';
import { useBadges } from '../../badges/data/badges';
import { badgesForProfile, canUseBadge } from '../../badges/rules/restriction';
import {
  FEEDBACK_FIELD_LABELS,
  FEEDBACK_TYPES,
  FEEDBACK_TYPE_FIELDS,
  FEEDBACK_TYPE_LABELS,
  giveFeedback,
  type FeedbackFieldKey,
  type FeedbackType,
} from '../data/feedbacks';
import { BadgeArt } from '../../badges/components/BadgeArt';
import { EMPLOYEES } from '../../signatures/data/feedbacks';
import styles from './GiveFeedbackModal.module.css';

const PEOPLE_OPTIONS = EMPLOYEES.filter((person) => person.active).map((person) => ({
  value: person.id,
  label: person.name,
  searchText: `${person.name} ${person.role}`,
}));

/** Opção "sem emblema" do seletor · radio não desmarca, então o vazio é uma opção. */
const NO_BADGE = 'none';

const TYPE_OPTIONS = FEEDBACK_TYPES.map((type) => ({ value: type, label: FEEDBACK_TYPE_LABELS[type] }));

const FIELD_PLACEHOLDERS: Record<FeedbackFieldKey, string> = {
  guidance: 'O que a pessoa pode fazer diferente da próxima vez.',
  behavior: 'O que você observou, com fatos e contexto.',
  impact: 'O efeito do comportamento no time, no cliente ou no resultado.',
};

/**
 * Oferecer feedback · o seletor de emblema só lista o que o perfil pode conceder.
 * Emblema restrito não aparece pra líder nem colaborador; o Salvar revalida a
 * regra, como o backend faria.
 */
export function GiveFeedbackModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { currentProfile } = useProfile();
  const available = badgesForProfile(useBadges(), currentProfile);
  const [type, setType] = useState<FeedbackType>('favorable');
  const [personId, setPersonId] = useState('');
  const [fields, setFields] = useState<Partial<Record<FeedbackFieldKey, string>>>({});
  const [badgeId, setBadgeId] = useState(NO_BADGE);
  const [visibleTo, setVisibleTo] = useState({ collaborator: true, leader: false });
  const [submitted, setSubmitted] = useState(false);

  const typeFields = FEEDBACK_TYPE_FIELDS[type];
  const filled = Object.fromEntries(
    typeFields.flatMap((key) => {
      const value = fields[key]?.trim();
      return value ? [[key, value]] : [];
    }),
  );
  const selected = available.find((badge) => badge.id === badgeId) ?? null;
  const personError = submitted && !personId ? 'Selecione quem recebe o feedback.' : undefined;
  const fieldsError = submitted && Object.keys(filled).length === 0;
  const badgeOptions = [
    { value: NO_BADGE, label: 'Sem emblema', description: 'O feedback sai sem emblema' },
    ...available.map((badge) => ({
      value: badge.id,
      label: badge.name,
      description: `${badge.points} pontos`,
      icon: <BadgeArt artwork={badge.artwork} imageUrl={badge.imageUrl} size="sm" />,
      badge: badge.adminOnly ? (
        <Tag size="sm" color="warning" leadingIcon={<Icon name="lock-01" size={12} />}>
          Restrito
        </Tag>
      ) : undefined,
    })),
  ];

  function handleTypeChange(value: string) {
    const next = FEEDBACK_TYPES.find((item) => item === value);
    if (next) setType(next);
  }

  function handleSend() {
    setSubmitted(true);
    if (!personId || Object.keys(filled).length === 0) return;
    if (selected && !canUseBadge(selected, currentProfile)) return;
    giveFeedback({ type, personId, fields: filled, badgeId: selected?.id ?? null, visibleTo });
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title="Novo feedback"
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

        <Select
          id="feedback-type"
          label="Tipo"
          options={TYPE_OPTIONS}
          value={type}
          onChange={handleTypeChange}
        />

        {typeFields.map((key) => (
          <Textarea
            key={key}
            label={FEEDBACK_FIELD_LABELS[key]}
            rows={3}
            placeholder={FIELD_PLACEHOLDERS[key]}
            value={fields[key] ?? ''}
            destructive={fieldsError}
            onChange={(e) => setFields((prev) => ({ ...prev, [key]: e.target.value }))}
          />
        ))}
        {fieldsError && <span className={styles.error}>Preencha ao menos um campo do feedback.</span>}

        <div className={styles.field}>
          <span className={styles.label}>Emblema (opcional)</span>
          <div className={styles.badgeList}>
            <RadioGroup
              name="feedback-badge"
              ariaLabel="Emblema do feedback"
              type="iconCard"
              columns={2}
              options={badgeOptions}
              value={badgeId}
              onChange={setBadgeId}
            />
          </div>
        </div>

        <div className={styles.visibility}>
          <span className={styles.label}>Visível para:</span>
          <Checkbox
            size="sm"
            checked={visibleTo.collaborator}
            onChange={(checked) => setVisibleTo((prev) => ({ ...prev, collaborator: checked }))}
          >
            Colaborador
          </Checkbox>
          <Checkbox
            size="sm"
            checked={visibleTo.leader}
            onChange={(checked) => setVisibleTo((prev) => ({ ...prev, leader: checked }))}
          >
            Líder
          </Checkbox>
        </div>
      </div>
    </Modal>
  );
}
