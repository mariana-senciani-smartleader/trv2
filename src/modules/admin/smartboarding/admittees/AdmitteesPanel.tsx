import { useMemo, useState } from 'react';
import { Button, Modal } from '@smartleader/ui';
import { UserPlus } from 'lucide-react';
import type { InviteStatus } from '../../../shared/onboarding/types';
import { useAdmittees } from './useAdmittees';
import { PanelHeader } from '../shared/PanelHeader';
import { AdmitteeCard } from './AdmitteeCard';
import { AdmitteeEditorModal } from './AdmitteeEditorModal';
import { AdmitteesEmptyState } from './AdmitteesEmptyState';
import {
  STATUS_IDS,
  STATUS_LABELS,
  STATUS_COLOR_VAR,
  fullName,
} from './data';
import styles from './AdmitteesPanel.module.css';
import sharedStyles from '../styles/smartboarding.module.css';

type StatusFilter = InviteStatus | 'all';

export function AdmitteesPanel() {
  const { admittees, deleteAdmittee, getAdmittee } = useAdmittees();
  const [editingId, setEditingId] = useState<string | 'new' | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<StatusFilter>('all');

  /* Contagem por status pra faixa de tracking. */
  const counts = useMemo(() => {
    const base: Record<InviteStatus, number> = {
      aguardando: 0,
      'em-andamento': 0,
      concluido: 0,
      cancelado: 0,
    };
    for (const a of admittees) base[a.status] += 1;
    return base;
  }, [admittees]);

  const visible = useMemo(
    () =>
      filter === 'all'
        ? admittees
        : admittees.filter((a) => a.status === filter),
    [admittees, filter],
  );

  const deleting = deletingId ? getAdmittee(deletingId) : undefined;

  function toggleFilter(next: StatusFilter) {
    setFilter((prev) => (prev === next ? 'all' : next));
  }

  function handleConfirmDelete() {
    if (deletingId) deleteAdmittee(deletingId);
    setDeletingId(null);
  }

  return (
    <div>
      <PanelHeader
        variant="title"
        title="Admissões"
        hint="Convide pessoas pro onboarding e acompanhe o andamento de cada uma. O processo aplicado é resolvido pelo cargo e tipo de contrato."
        actions={
          <Button
            variant="primary"
            size="sm"
            iconLeading={<UserPlus size={14} strokeWidth={2.4} />}
            onClick={() => setEditingId('new')}
          >
            Convidar pessoa
          </Button>
        }
      />

      {admittees.length > 0 && (
        <div className={styles.stats} role="group" aria-label="Filtrar por status">
          <button
            type="button"
            className={styles.stat}
            data-active={filter === 'all'}
            onClick={() => setFilter('all')}
          >
            <span className={styles.statCount}>{admittees.length}</span>
            <span className={styles.statLabel}>Total</span>
          </button>
          {STATUS_IDS.map((s) => (
            <button
              key={s}
              type="button"
              className={styles.stat}
              data-active={filter === s}
              onClick={() => toggleFilter(s)}
              style={{ ['--stat-color' as string]: STATUS_COLOR_VAR[s] }}
            >
              <span className={styles.statDot} aria-hidden="true" />
              <span className={styles.statCount}>{counts[s]}</span>
              <span className={styles.statLabel}>{STATUS_LABELS[s]}</span>
            </button>
          ))}
        </div>
      )}

      {admittees.length === 0 ? (
        <AdmitteesEmptyState onInvite={() => setEditingId('new')} />
      ) : visible.length === 0 ? (
        <div className={sharedStyles.emptyState}>
          <strong>Nenhuma pessoa neste status</strong>
          <p>Limpe o filtro pra ver todas as admissões.</p>
        </div>
      ) : (
        <ul className={sharedStyles.list}>
          {visible.map((admittee) => (
            <AdmitteeCard
              key={admittee.id}
              admittee={admittee}
              onEdit={() => setEditingId(admittee.id)}
              onDelete={() => setDeletingId(admittee.id)}
            />
          ))}
        </ul>
      )}

      <AdmitteeEditorModal
        admitteeId={editingId}
        onClose={() => setEditingId(null)}
      />

      <Modal
        open={deletingId !== null}
        onClose={() => setDeletingId(null)}
        title={
          deleting
            ? `Remover "${fullName(deleting)}"?`
            : 'Remover admissão?'
        }
        subtitle="O convite e o progresso desta pessoa serão removidos. Esta ação não pode ser desfeita."
        size="sm"
        featuredIconVariant="warning"
        actions={
          <>
            <Button variant="secondary" onClick={() => setDeletingId(null)}>
              Cancelar
            </Button>
            <Button variant="destructive-primary" onClick={handleConfirmDelete}>
              Remover
            </Button>
          </>
        }
      />
    </div>
  );
}
