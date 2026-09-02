import { Download, History } from 'lucide-react';
import { Button, EmptyState, Modal } from '@smartleader/ui';

import { MONTH_LONG, formatDate } from '../rules';
import type { GoalLogEntry } from '../types';
import styles from '../styles/appraisal.module.css';

const ACTION_LABEL: Record<GoalLogEntry['action'], string> = {
  closed: 'Encerramento',
  reactivated: 'Reativação',
  created: 'Criação',
  appraised: 'Apuração',
};

interface GoalHistoryModalProps {
  goalTitle: string;
  monthIndex: number;
  entries: GoalLogEntry[];
  onClose: () => void;
}

/* Exporta o log como CSV · o histórico serve pra auditoria, e auditoria pede o
   dado fora da tela. Gerado no cliente porque o protótipo não tem endpoint. */
function exportCsv(goalTitle: string, monthIndex: number, entries: GoalLogEntry[]) {
  const header = ['Data', 'Autor', 'Ação', 'Detalhe'];
  const rows = entries.map((e) => [
    formatDate(e.at),
    e.author,
    ACTION_LABEL[e.action],
    e.detail,
  ]);
  /* Aspas duplicadas · detalhe carrega justificativa escrita pelo usuário, que
     pode conter vírgula e aspas. */
  const csv = [header, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `historico-${goalTitle}-${MONTH_LONG[monthIndex]}.csv`
    .toLowerCase()
    .replace(/\s+/g, '-');
  link.click();
  URL.revokeObjectURL(url);
}

/* Histórico da meta no mês · é onde o log de rastreabilidade do card 86ak6ehbg
   fica consultável. Sem esta tela o autor e a data eram gravados e nunca vistos. */
export function GoalHistoryModal({
  goalTitle,
  monthIndex,
  entries,
  onClose,
}: GoalHistoryModalProps) {
  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      featuredIcon={<History size={20} strokeWidth={2} />}
      headerType="horizontalLeftAligned"
      divider
      title="Histórico de aprovação de meta"
      subtitle={`Mês: ${MONTH_LONG[monthIndex]}`}
      actions={
        <>
          {/* No print legado o Exportar fica no cabeçalho · aqui vai nas ações,
              que é onde o Modal do DS coloca ação, e o cabeçalho não tem slot. */}
          <Button
            variant="secondary"
            iconLeading={<Download size={16} />}
            disabled={entries.length === 0}
            onClick={() => exportCsv(goalTitle, monthIndex, entries)}
          >
            Exportar
          </Button>
          <Button onClick={onClose}>Fechar</Button>
        </>
      }
    >
      {entries.length === 0 ? (
        <EmptyState
          icon={<History size={26} />}
          title="Nenhum log encontrado"
          subtitle="As ações feitas nesta meta aparecem aqui, com autor e data."
        />
      ) : (
        <ol className={styles.logList}>
          {entries.map((entry) => (
            <li key={entry.id} className={styles.logItem}>
              <div className={styles.logHead}>
                <span className={styles.logAction}>{ACTION_LABEL[entry.action]}</span>
                <span className={styles.logMeta}>
                  {entry.author} · {formatDate(entry.at)}
                </span>
              </div>
              <p className={styles.logDetail}>{entry.detail}</p>
            </li>
          ))}
        </ol>
      )}
    </Modal>
  );
}
