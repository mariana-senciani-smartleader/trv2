import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronLeft,
  MessageSquare,
  Minus,
  Paperclip,
  Pencil,
  Plus,
} from 'lucide-react';
import { Alert, Button } from '@smartleader/ui';

import { AttachEvidenceModal } from '../components/AttachEvidenceModal';

import {
  MONTH_SHORT,
  accumulated,
  findTrackedGoal,
  monthDeviation,
  monthFarol,
  saveAppraisal,
} from '../data/goal-tracking';
import { isEvidenceRequired } from '../data/plan-configs';
import type { AppraisalAttachment, Farol, MonthlyAppraisal, TrackedGoal } from '../types';
import styles from '../styles/appraisal.module.css';
import shell from '../styles/goals.module.css';
import form from '../styles/settings.module.css';

const FAROL_CLASS: Record<Farol, string> = {
  below: styles.farolBelow,
  within: styles.farolWithin,
  above: styles.farolAbove,
};

function decimal2(value: number | null): string {
  if (value === null) return '-';
  return value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/* Meses que a tela abre pra apuração · os que já têm lançamento, e dezembro
   como porta de entrada quando a meta ainda não foi apurada em mês nenhum. */
function appraisableMonths(goal: TrackedGoal): MonthlyAppraisal[] {
  const withData = goal.months.filter((m) => m.planned !== null || m.actual !== null);
  return withData.length > 0 ? withData : [goal.months[11]];
}

interface DraftRow {
  monthIndex: number;
  planned: string;
  actual: string;
  attachments: AppraisalAttachment[];
  savedBeforeEvidenceRule: boolean;
}

function toDraft(month: MonthlyAppraisal): DraftRow {
  return {
    monthIndex: month.monthIndex,
    planned: month.planned === null ? '' : String(month.planned),
    actual: month.actual === null ? '' : String(month.actual),
    attachments: month.attachments,
    savedBeforeEvidenceRule: month.savedBeforeEvidenceRule ?? false,
  };
}

/* Apuração da meta · página inteira, uma linha por mês aberto.

   Não é modal: a tabela tem 11 colunas e o fluxo termina num "Pronto!" de
   rodapé fixo, igual ao formulário de configuração do plano.

   O switch "Evidência obrigatória na apuração" (card 86ak6tjyf) marca a coluna
   ANEXOS como obrigatória e trava o "Pronto!". A validação de verdade roda no
   `saveAppraisal` do store · aqui a UI só antecipa o bloqueio, porque o card
   exige a mesma rejeição no backend. */
function GoalAppraisal({ goal }: { goal: TrackedGoal }) {
  const navigate = useNavigate();
  const evidenceRequired = isEvidenceRequired();
  const [rows, setRows] = useState<DraftRow[]>(() => appraisableMonths(goal).map(toDraft));
  const [error, setError] = useState<string | null>(null);
  /** Mês cujo modal de anexos está aberto · `null` quando fechado. */
  const [attachingMonth, setAttachingMonth] = useState<number | null>(null);

  const backTo = '/goals/plan/tracking';

  const updateRow = (monthIndex: number, patch: Partial<DraftRow>) => {
    setRows((rs) => rs.map((r) => (r.monthIndex === monthIndex ? { ...r, ...patch } : r)));
    setError(null);
  };

  /* Linha salva antes da ativação do switch segue válida e não vira pendência
     (cenário 5) · só o que for lançado agora precisa de evidência. */
  const rowNeedsEvidence = (row: DraftRow) =>
    evidenceRequired && !row.savedBeforeEvidenceRule && row.attachments.length === 0;

  const blocked = rows.some(rowNeedsEvidence);
  const attaching = rows.find((r) => r.monthIndex === attachingMonth) ?? null;

  const handleSave = () => {
    for (const row of rows) {
      const result = saveAppraisal(
        {
          goalId: goal.id,
          monthIndex: row.monthIndex,
          planned: row.planned === '' ? null : Number(row.planned),
          actual: row.actual === '' ? null : Number(row.actual),
          attachments: row.attachments,
        },
        /* Linha anterior à regra passa direto · a obrigatoriedade não é retroativa. */
        evidenceRequired && !row.savedBeforeEvidenceRule,
      );
      if (!result.ok) {
        setError(result.error);
        return;
      }
    }
    navigate(backTo);
  };

  return (
    <div className={shell.body}>
      <div>
        <button type="button" className={form.formBack} onClick={() => navigate(backTo)}>
          <ChevronLeft size={18} />
          Voltar para o acompanhamento de metas
        </button>
        <h1 className={form.formTitle}>{goal.title}</h1>
        <p className={styles.pageSubtitle}>Responsável: {goal.ownerName}</p>
      </div>

      <Alert
        color="warning"
        size="full-width"
        title="Plano de metas"
        description="A apuração do plano de metas não está ativa para o ciclo atual."
      />

      {evidenceRequired && (
        <Alert
          color="brand"
          size="full-width"
          title="Evidência obrigatória"
          description="Este plano exige pelo menos um arquivo de evidência para salvar a apuração. Lançamentos salvos antes da ativação da regra seguem válidos."
        />
      )}

      {error && <Alert color="error" size="full-width" role="alert" title={error} />}

      <div className={form.card}>
        <div className={styles.scroller}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Mês</th>
                <th>Planejado no mês</th>
                <th>Realizado no mês</th>
                <th>Desvio no mês</th>
                <th>Planejado acumulado</th>
                <th>Realizado acumulado</th>
                <th>Desvio acumulado</th>
                <th>Farol</th>
                <th>Plano de ação</th>
                <th>Anexos{evidenceRequired && <span className={styles.required}> *</span>}</th>
                <th>Anotações</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const source = goal.months[row.monthIndex];
                const preview: MonthlyAppraisal = {
                  ...source,
                  planned: row.planned === '' ? null : Number(row.planned),
                  actual: row.actual === '' ? null : Number(row.actual),
                };
                const deviation = monthDeviation(preview);
                const acc = accumulated(goal, row.monthIndex);
                const farol = monthFarol(preview, goal);
                const missing = rowNeedsEvidence(row);
                const Icon = farol === 'below' ? ArrowDown : farol === 'above' ? ArrowUp : Minus;

                return (
                  <tr key={row.monthIndex}>
                    <td>{MONTH_SHORT[row.monthIndex]}</td>
                    <td>
                      <input
                        className={styles.cellInput}
                        type="number"
                        value={row.planned}
                        aria-label={`Planejado em ${MONTH_SHORT[row.monthIndex]}`}
                        onChange={(e) => updateRow(row.monthIndex, { planned: e.target.value })}
                      />
                    </td>
                    <td>
                      <input
                        className={styles.cellInput}
                        type="number"
                        value={row.actual}
                        aria-label={`Realizado em ${MONTH_SHORT[row.monthIndex]}`}
                        onChange={(e) => updateRow(row.monthIndex, { actual: e.target.value })}
                      />
                    </td>
                    <td>{deviation === null ? '-' : `${goal.unit} ${decimal2(deviation)}`}</td>
                    <td>{decimal2(acc.planned)}</td>
                    <td>{decimal2(acc.actual)}</td>
                    <td>{decimal2(acc.deviation)}</td>
                    <td>
                      {farol && (
                        <span className={`${styles.farol} ${FAROL_CLASS[farol]}`}>
                          <Icon size={13} strokeWidth={2.4} />
                        </span>
                      )}
                    </td>
                    <td>
                      <span className={styles.countBadge}>
                        <Pencil size={13} /> {source.actionPlanCount}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className={`${styles.attachButton} ${missing ? styles.attachMissing : ''}`.trim()}
                        onClick={() => setAttachingMonth(row.monthIndex)}
                        aria-label={`Anexos de ${MONTH_SHORT[row.monthIndex]}`}
                      >
                        {row.attachments.length === 0 ? <Plus size={13} /> : <Paperclip size={13} />}
                        {row.attachments.length}
                      </button>
                      {missing && <p className={styles.missingHint}>Evidência obrigatória</p>}
                      {row.savedBeforeEvidenceRule && evidenceRequired && (
                        <p className={styles.grandfatheredHint}>Anterior à regra</p>
                      )}
                    </td>
                    <td>
                      <span className={styles.countBadge}>
                        <MessageSquare size={13} /> {source.noteCount}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className={styles.recordCount}>
          Exibindo 1 a {rows.length} de {rows.length} registros
        </p>
      </div>

      {attaching && (
        <AttachEvidenceModal
          key={attaching.monthIndex}
          goalTitle={goal.title}
          monthIndex={attaching.monthIndex}
          attachments={attaching.attachments}
          evidenceRequired={evidenceRequired && !attaching.savedBeforeEvidenceRule}
          onClose={() => setAttachingMonth(null)}
          onConfirm={(attachments) => {
            updateRow(attaching.monthIndex, { attachments });
            setAttachingMonth(null);
          }}
        />
      )}

      <div className={form.footerBar}>
        {blocked && (
          <span className={styles.blockedNote}>
            Anexe a evidência para concluir a apuração.
          </span>
        )}
        <span className={form.footerSpacer} />
        <Button variant="secondary" onClick={() => navigate(backTo)}>
          Cancelar
        </Button>
        <Button iconLeading={<Check size={16} />} onClick={handleSave} disabled={blocked}>
          Pronto!
        </Button>
      </div>
    </div>
  );
}

export function GoalAppraisalView() {
  const { goalId } = useParams();
  const goal = findTrackedGoal(goalId);
  if (!goal) return <Navigate to="/goals/plan/tracking" replace />;
  /* `key` remonta a tela ao trocar de meta · o seed do formulário vem do lazy
     initializer do useState, que só roda na montagem. */
  return <GoalAppraisal key={goal.id} goal={goal} />;
}
