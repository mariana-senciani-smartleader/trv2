import { Copy, Flag, Pencil, Plus, RotateCcw, Trash2, type LucideIcon } from 'lucide-react';
import { useMetas } from '../../../../hooks/useMetas';
import { formatDateBR } from '../logic/format';
import type { CycleAuditAction } from '../types';
import styles from '../styles/settings.module.css';

const ACTION_LABEL: Record<CycleAuditAction, string> = {
  create: 'Ciclo criado',
  edit: 'Ciclo editado',
  copy: 'Ciclo copiado',
  delete: 'Ciclo excluído',
  close: 'Ciclo encerrado',
  reopen: 'Ciclo reaberto',
};

const ACTION_ICON: Record<CycleAuditAction, LucideIcon> = {
  create: Plus,
  edit: Pencil,
  copy: Copy,
  delete: Trash2,
  close: Flag,
  reopen: RotateCcw,
};

interface SettingsCycleAuditSectionProps {
  isV5: boolean;
}

/**
 * Log de auditoria das ações de ciclo (card · DoD "criar/editar/excluir/copiar/encerrar
 * registrados em log para rastreabilidade"). Lista read-only · no backend a trilha é
 * persistida e imutável; aqui é in-memory e reinicia no refresh.
 */
export default function SettingsCycleAuditSection({ isV5 }: SettingsCycleAuditSectionProps) {
  const { cycleAuditLog } = useMetas();

  return (
    <section className={isV5 ? styles.sectionRowV5Stack : styles.sectionCard}>
      <div className={styles.masterText}>
        <h3 className={styles.masterTitle}>Log de auditoria do ciclo</h3>
        <p className={styles.masterHint}>
          Registro das ações de ciclo (criar, editar, excluir, copiar, encerrar e reabrir) para
          rastreabilidade. No backend a trilha é persistida e imutável · aqui é in-memory e reinicia ao
          atualizar a página.
        </p>
      </div>

      {cycleAuditLog.length === 0 ? (
        <p className={styles.auditEmpty}>Nenhuma ação de ciclo registrada ainda.</p>
      ) : (
        <ul className={styles.auditList}>
          {cycleAuditLog.map(entry => {
            const Icon = ACTION_ICON[entry.action];
            return (
              <li key={entry.id} className={styles.auditRow}>
                <span className={styles.auditIcon} aria-hidden="true">
                  <Icon size={16} strokeWidth={2} />
                </span>
                <div className={styles.auditBody}>
                  <span className={styles.auditTitle}>
                    {ACTION_LABEL[entry.action]} · {entry.cycleName}
                  </span>
                  <span className={styles.auditMeta}>
                    {entry.actor} · {formatDateBR(entry.at)}
                    {entry.detail ? ` · ${entry.detail}` : ''}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
