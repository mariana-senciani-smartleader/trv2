import { Download, History } from 'lucide-react';
import { Button, EmptyState, Modal } from '@smartleader/ui';

import { csvFileName, downloadCsv, toCsv } from '../lib/csv';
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
      /* `viewport` · a lista cresce com o uso e o rodapé precisa continuar
         alcançável sem rolar a página. Sem isto o modal cresce junto com o
         conteúdo (o histórico já ocupava 572px vazio numa janela de 800). */
      maxHeight="viewport"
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
            onClick={() =>
              downloadCsv(
                csvFileName('historico', goalTitle, MONTH_LONG[monthIndex]),
                toCsv(
                  ['Data', 'Autor', 'Ação', 'Detalhe'],
                  entries.map((e) => [
                    formatDate(e.at),
                    e.author,
                    ACTION_LABEL[e.action],
                    e.detail,
                  ]),
                ),
              )
            }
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
