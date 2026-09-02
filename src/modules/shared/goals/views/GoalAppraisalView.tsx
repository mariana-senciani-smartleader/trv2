import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronLeft,
  Download,
  History,
  MessageSquare,
  Minus,
  Paperclip,
  Pencil,
} from 'lucide-react';
import { Alert, Button } from '@smartleader/ui';

import { csvFileName, downloadCsv, toCsv } from '../lib/csv';
import { AttachEvidenceModal } from '../components/AttachEvidenceModal';
import { GoalHistoryModal } from '../components/GoalHistoryModal';

import { findTrackedGoal, saveAppraisal } from '../data/goal-tracking';
import {
  MONTH_SHORT,
  appraisableMonths,
  decimal2,
  farolFor,
  goalTotals,
  isMonthEditable,
  logForMonth,
  needsEvidence,
  rowAccumulated,
  previewDeviationPercent,
  previewPercent,
} from '../rules';
import { isEvidenceRequired } from '../data/plan-configs';
import type { AppraisalAttachment, Farol, MonthlyAppraisal, TrackedGoal } from '../types';
import styles from '../styles/appraisal.module.css';
import shell from '../styles/goals.module.css';
import form from '../styles/settings.module.css';

/* Piso de largura do campo de realizado, em `ch` · cabe o placeholder "Insira o
   valor" e deixa a coluna exatamente no tamanho do próprio título. Acima disso
   quem manda é o valor digitado: o campo cresce, a coluna cresce junto e as
   colunas de ação cedem espaço até o piso delas, que é o título. */
const FIELD_MIN_CH = 11;

const FAROL_CLASS: Record<Farol, string> = {
  below: styles.farolBelow,
  within: styles.farolWithin,
  above: styles.farolAbove,
};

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
  /** Mês cujo histórico está aberto · `null` quando fechado. */
  const [historyMonth, setHistoryMonth] = useState<number | null>(null);
  /* Sem persistência de propósito · ver o comentário no ponto de uso. */
  const [calcNoteOpen, setCalcNoteOpen] = useState(true);

  const backTo = '/goals/plan/tracking';

  const updateRow = (monthIndex: number, patch: Partial<DraftRow>) => {
    setRows((rs) => rs.map((r) => (r.monthIndex === monthIndex ? { ...r, ...patch } : r)));
    setError(null);
  };

  /* A regra vive em `rules/appraisal.ts` · a tela só a consulta. É a mesma
     função que o `saveAppraisal` usa para rejeitar. */
  const rowNeedsEvidence = (row: DraftRow) => needsEvidence(row, evidenceRequired);

  const blocked = rows.some(rowNeedsEvidence);

  /* Reage ao que está digitado · mesma razão das demais `preview*`. */
  const totals = goalTotals(
    goal,
    rows.map((r) => ({
      monthIndex: r.monthIndex,
      planned: r.planned === '' ? null : Number(r.planned),
      actual: r.actual === '' ? null : Number(r.actual),
    })),
  );
  const attaching = rows.find((r) => r.monthIndex === attachingMonth) ?? null;

  const handleSave = () => {
    for (const row of rows) {
      if (!isMonthEditable(goal, row.monthIndex)) continue;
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
    <div>
      {/* Mesma faixa branca das outras telas do fluxo · variante sem abas. */}
      <div className={`${form.formHero} ${form.formHeroFlush}`}>
        <div className={form.formHeroContent}>
          <button type="button" className={form.formBack} onClick={() => navigate(backTo)}>
            <ChevronLeft size={18} />
            Voltar para o acompanhamento de metas
          </button>
          <h1 className={form.formTitle}>{goal.title}</h1>
          <p className={styles.pageSubtitle}>Responsável: {goal.ownerName}</p>
        </div>
      </div>

      <div className={`${shell.body} ${form.formPage}`}>

      <div className={styles.totals}>
        <div className={styles.totalCard}>
          <p className={styles.totalLabel}>Objetivo total</p>
          <p className={styles.totalValue}>
            {decimal2(totals.target)}
            {goal.unit === '%' ? '%' : ''}
          </p>
        </div>
        <div className={styles.totalCard}>
          <p className={styles.totalLabel}>% atingido da meta total</p>
          <p className={styles.totalValue}>
            {totals.achievedPercent === null ? '-' : `${decimal2(totals.achievedPercent)}%`}
          </p>
        </div>
        <div className={styles.totalCard}>
          <p className={styles.totalLabel}>Diferença para a meta</p>
          <p
            className={`${styles.totalValue} ${totals.difference < 0 ? styles.totalValueNegative : ''}`.trim()}
          >
            {decimal2(totals.difference)}
          </p>
        </div>

      </div>

      {/* Dispensável, mas volta a cada carregamento · de propósito, e por isso
          o estado NÃO é persistido. A regra muda como os números da tabela são
          lidos: quem chega na tela precisa vê-la, mesmo tendo dispensado ontem.
          Fechar serve para tirar da frente agora, não para nunca mais ver. */}
      {calcNoteOpen && (
        <Alert
          color="brand"
          size="floating"
          title="Como estes números são calculados"
          description="Desvio no mês e os acumulados consideram apenas apurações aprovadas."
          onClose={() => setCalcNoteOpen(false)}
          closeLabel="Dispensar aviso"
        />
      )}

      {evidenceRequired && (
        <Alert
          color="brand"
          size="floating"
          title="Evidência obrigatória"
          description="Este plano exige pelo menos um arquivo de evidência para salvar a apuração. Lançamentos salvos antes da ativação da regra seguem válidos."
        />
      )}

      {error && <Alert color="error" size="floating" role="alert" title={error} />}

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
                <th>Histórico</th>
              </tr>
            </thead>
            <tbody>
              {/* Esta tabela é de EDIÇÃO: os números refletem o que está
                  digitado, ainda não salvo. Por isso usa `preview*`, que o nome
                  já declara · o servidor não conhece o que não foi enviado. Ao
                  salvar, ele devolve as estatísticas de verdade. */}
              {rows.map((row) => {
                const source = goal.months[row.monthIndex];
                const planned = row.planned === '' ? null : Number(row.planned);
                const actual = row.actual === '' ? null : Number(row.actual);
                const edits = rows.map((r) => ({
                  monthIndex: r.monthIndex,
                  planned: r.planned === '' ? null : Number(r.planned),
                  actual: r.actual === '' ? null : Number(r.actual),
                }));
                const deviationPercent = previewDeviationPercent(planned, actual);
                const acc = rowAccumulated(goal, row.monthIndex, edits);
                const farol = farolFor(previewPercent(planned, actual), goal);
                const missing = rowNeedsEvidence(row);
                /* Mês congelado por encerramento · continua na tabela, porque o
                   histórico não some, mas não recebe edição. */
                const editable = isMonthEditable(goal, row.monthIndex);
                const Icon = farol === 'below' ? ArrowDown : farol === 'above' ? ArrowUp : Minus;

                return (
                  <tr key={row.monthIndex} data-frozen={!editable || undefined}>
                    <td>
                      {MONTH_SHORT[row.monthIndex]}
                      {!editable && <span className={styles.frozenHint}>congelado</span>}
                    </td>
                    <td className={styles.numeric}>
                      {/* Somente leitura · o planejado vem da CRIAÇÃO da meta,
                          onde se define objetivo, período e se acumula por soma
                          ou média. A apuração não redefine a meta. */}
                      {decimal2(planned)}
                    </td>
                    <td className={styles.numeric}>
                      <input
                        className={`${styles.cellInput} ${styles.numeric}`}
                        type="number"
                        /* Largura medida pelo texto, em `ch`. Não dá pra usar o
                           atributo `size`: ele não se aplica a `type="number"`,
                           e sem largura o Chrome joga o campo pros ~212px do
                           padrão dele. Com largura fixa em CSS o problema era o
                           oposto · o campo parava de crescer e um valor longo
                           rolava dentro dele em vez de alargar a coluna. O `+1`
                           é a folga do spinner do input numérico. */
                        style={{ width: `${Math.max(FIELD_MIN_CH, row.actual.length + 1)}ch` }}
                        value={row.actual}
                        disabled={!editable}
                        /* Só no mês aberto · num mês congelado por encerramento
                           o convite a lançar seria uma promessa falsa. */
                        placeholder={editable ? 'Insira o valor' : undefined}
                        aria-label={`Realizado em ${MONTH_SHORT[row.monthIndex]}`}
                        onChange={(e) => updateRow(row.monthIndex, { actual: e.target.value })}
                      />
                    </td>
                    {/* Desvio em percentual · a unidade da meta não entra aqui,
                        porque o número é relativo ao planejado, não absoluto. */}
                    <td className={styles.numeric}>
                      {deviationPercent === null ? '-' : `${decimal2(deviationPercent)}%`}
                    </td>
                    <td className={styles.numeric}>{decimal2(acc.planned)}</td>
                    <td className={styles.numeric}>{decimal2(acc.actual)}</td>
                    <td className={styles.numeric}>{decimal2(acc.deviation)}</td>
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
                        <Paperclip size={13} />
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
                    <td>
                      <button
                        type="button"
                        className={styles.attachButton}
                        onClick={() => setHistoryMonth(row.monthIndex)}
                        aria-label={`Histórico de ${MONTH_SHORT[row.monthIndex]}`}
                      >
                        <History size={13} /> Ver
                      </button>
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

      {historyMonth !== null && (
        <GoalHistoryModal
          goalTitle={goal.title}
          monthIndex={historyMonth}
          entries={logForMonth(goal, historyMonth)}
          onClose={() => setHistoryMonth(null)}
        />
      )}

      <div className={form.footerBar}>
        {/* Cancelar à esquerda e terciário · sair não é uma alternativa à
            conclusão, é o caminho de desistir. Deixá-lo ao lado do primário,
            com peso de secundário, faz os dois disputarem a mesma decisão. */}
        <Button variant="tertiary" onClick={() => navigate(backTo)}>
          Cancelar
        </Button>
        {blocked && (
          <span className={styles.blockedNote}>
            Anexe a evidência para concluir a apuração.
          </span>
        )}
        <span className={form.footerSpacer} />
        <Button
          variant="secondary"
          iconLeading={<Download size={16} />}
          onClick={() =>
            downloadCsv(
              csvFileName('apuracao', goal.title),
              toCsv(
                [
                  'Mês',
                  'Planejado no mês',
                  'Realizado no mês',
                  'Desvio no mês (%)',
                  'Planejado acumulado',
                  'Realizado acumulado',
                  'Desvio acumulado',
                ],
                rows.map((row) => {
                  const planned = row.planned === '' ? null : Number(row.planned);
                  const actual = row.actual === '' ? null : Number(row.actual);
                  const acc = rowAccumulated(
                    goal,
                    row.monthIndex,
                    rows.map((r) => ({
                      monthIndex: r.monthIndex,
                      planned: r.planned === '' ? null : Number(r.planned),
                      actual: r.actual === '' ? null : Number(r.actual),
                    })),
                  );
                  return [
                    MONTH_SHORT[row.monthIndex],
                    decimal2(planned),
                    decimal2(actual),
                    decimal2(previewDeviationPercent(planned, actual)),
                    decimal2(acc.planned),
                    decimal2(acc.actual),
                    decimal2(acc.deviation),
                  ];
                }),
              ),
            )
          }
        >
          Exportar
        </Button>
        <Button iconLeading={<Check size={16} />} onClick={handleSave} disabled={blocked}>
          Pronto!
        </Button>
        </div>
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
