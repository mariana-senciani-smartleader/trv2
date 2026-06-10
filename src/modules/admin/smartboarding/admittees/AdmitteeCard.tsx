import { useState } from 'react';
import { Link2, Check, Trash2, Crown } from 'lucide-react';
import type { Admittee, InviteStatus } from '../../../shared/onboarding/types';
import { useAdmittees } from './useAdmittees';
import { useSmartboarding } from '../useSmartboarding';
import { CONTRACT_TYPE_LABELS } from '../data';
import {
  STATUS_IDS,
  STATUS_LABELS,
  STATUS_COLOR_VAR,
  fullName,
  initialsOf,
  resolveProcess,
  inviteLink,
} from './data';
import styles from './AdmitteeCard.module.css';

interface AdmitteeCardProps {
  admittee: Admittee;
  onEdit: () => void;
  onDelete: () => void;
}

export function AdmitteeCard({ admittee, onEdit, onDelete }: AdmitteeCardProps) {
  const { setStatus } = useAdmittees();
  const { saved } = useSmartboarding();
  const [copied, setCopied] = useState(false);

  const process = resolveProcess(admittee, saved.processes);

  function handleCopyLink() {
    void navigator.clipboard
      ?.writeText(inviteLink(admittee.invite.hash))
      .then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1600);
      })
      .catch(() => {
        /* clipboard bloqueado · no-op */
      });
  }

  return (
    <li className={styles.card}>
      <span className={styles.avatar} aria-hidden="true">
        {initialsOf(admittee)}
      </span>

      <button
        type="button"
        className={styles.body}
        onClick={onEdit}
        aria-label={`Editar ${fullName(admittee)}`}
      >
        <div className={styles.header}>
          <h4 className={styles.name}>{fullName(admittee)}</h4>
          {admittee.isLeader && (
            <span className={styles.leaderTag}>
              <Crown size={10} strokeWidth={2.4} /> Liderança
            </span>
          )}
          <span
            className={styles.statusBadge}
            style={{ ['--status-color' as string]: STATUS_COLOR_VAR[admittee.status] }}
          >
            <span className={styles.statusDot} aria-hidden="true" />
            {STATUS_LABELS[admittee.status]}
          </span>
        </div>

        <div className={styles.metaRow}>
          <span className={styles.metaPill}>{admittee.role || 'sem cargo'}</span>
          {admittee.area && <span className={styles.metaPill}>{admittee.area}</span>}
          {admittee.contractType && (
            <span className={styles.metaPill}>
              {CONTRACT_TYPE_LABELS[admittee.contractType]}
            </span>
          )}
          <span className={styles.metaPill}>
            {process ? process.name : 'sem processo'}
          </span>
        </div>

        <span className={styles.metaMuted}>
          {admittee.email} · convite por{' '}
          {admittee.invite.method === 'email' ? 'e-mail' : 'link'}
        </span>
      </button>

      <div className={styles.actions}>
        <select
          className={styles.statusSelect}
          value={admittee.status}
          onChange={(e) => setStatus(admittee.id, e.target.value as InviteStatus)}
          aria-label={`Status de ${fullName(admittee)}`}
        >
          {STATUS_IDS.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>

        <button
          type="button"
          className={`${styles.iconBtn} ${copied ? styles.iconBtnOk : ''}`}
          onClick={handleCopyLink}
          aria-label="Copiar link do convite"
          title={copied ? 'Link copiado' : 'Copiar link do convite'}
        >
          {copied ? (
            <Check size={14} strokeWidth={2.4} />
          ) : (
            <Link2 size={14} strokeWidth={2.2} />
          )}
        </button>

        <button
          type="button"
          className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
          onClick={onDelete}
          aria-label={`Excluir ${fullName(admittee)}`}
          title="Excluir"
        >
          <Trash2 size={14} strokeWidth={2.2} />
        </button>
      </div>
    </li>
  );
}
