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
import { DiscardChangesModal } from '../components/DiscardChangesModal';
import { GoalHistoryModal } from '../components/GoalHistoryModal';
import { useGoalsToast } from '../toast/useGoalsToast';
import { TableFooter } from '../components/TableFooter';
import { usePagination } from '../hooks/usePagination';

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
/* Vive no MÓDULO, não no componente · é o que faz o card de cálculo ficar
   fechado ao navegar e voltar, e reaparecer só quando a página recarrega (o
   módulo é reavaliado no refresh). */
let calcNoteVisible = true;

function GoalAppraisal({ goal }: { goal: TrackedGoal }) {
  const navigate = useNavigate();
  const evidenceRequired = isEvidenceRequired();
  const [rows, setRows] = useState<DraftRow[]>(() => appraisableMonths(goal).map(toDraft));
  /* Retrato do que veio salvo · a comparação com ele é o que define "alteração
     pendente". Um `useRef` não serve: o valor precisa sobreviver ao re-render
     sem ser recalculado, e `useState` com inicializador preguiçoso já faz isso. */
  const [initialRows] = useState<DraftRow[]>(() => appraisableMonths(goal).map(toDraft));
  const [confirmingLeave, setConfirmingLeave] = useState(false);
  const { show: showToast } = useGoalsToast();

  /* A tabela mostra a fatia da página; o cálculo continua lendo `rows` inteiro ·
     acumulado e totais são do ANO, não da página. Com o primeiro degrau em 12 a
     página cabe o ano todo, então na prática não corta · o seletor existe pela
     consistência com o legado. */
  const { visible: visibleRows, footer } = usePagination(rows);
  const [error, setError] = useState<string | null>(null);
  /** Mês cujo modal de anexos está aberto · `null` quando fechado. */
  const [attachingMonth, setAttachingMonth] = useState<number | null>(null);
  /** Mês cujo histórico está aberto · `null` quando fechado. */
  const [historyMonth, setHistoryMonth] = useState<number | null>(null);
  /* Fechado fica fechado até o REFRESH · o estado mora no módulo, não no
     componente. Em `useState` ele voltaria a cada entrada na tela, e o card
     pede o contrário: some ao fechar, volta quando a página recarrega. Fora do
     `sessionStorage` de propósito, senão nem o refresh o traria de volta. */
  const [calcNoteOpen, setCalcNoteOpen] = useState(calcNoteVisible);

  const backTo = '/goals/plan/tracking';

  const updateRow = (monthIndex: number, patch: Partial<DraftRow>) => {
    setRows((rs) => rs.map((r) => (r.monthIndex === monthIndex ? { ...r, ...patch } : r)));
    setError(null);
  };

  /* A regra vive em `rules/appraisal.ts` · a tela só a consulta. É a mesma
     função que o `saveAppraisal` usa para rejeitar. */
  const rowNeedsEvidence = (row: DraftRow) => needsEvidence(row, evidenceRequired);

  /* Há alteração pendente? · compara com o que foi carregado da meta. É o que
     habilita o "Pronto!" (cenário 2 do card de redesign). O botão NÃO é mais
     desabilitado por falta de evidência: com ele travado o usuário nunca chega
     a clicar, e o cenário 3 pede justamente que o clique aconteça e a recusa
     seja explicada. */
  const dirty = rows.some((row, index) => {
    const original = initialRows[index];
    return !original || row.actual !== original.actual || row.planned !== original.planned;
  });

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
        /* Erro fica na tela, não em toast · toast neste produto é confirmação de
           sucesso. O card pede a mensagem "em toast", divergência registrada
           com o PO. Os valores digitados ficam onde estão. */
        setError(result.error);
        return;
      }
    }
    /* Fechado só depois do último salvamento dar certo · anunciar antes seria
       mentira se alguma linha fosse recusada no meio. */
    showToast({ message: 'Apuração salva.', variant: 'success' });
    navigate(backTo);
  };

  /* Sair com alteração pendente pede confirmação · vale para o Cancelar e para
     o "Voltar para o acompanhamento" do topo, que descartam a mesma coisa. */
  const leave = () => {
    if (dirty) {
      setConfirmingLeave(true);
      return;
    }
    navigate(backTo);
  };

  return (
    <div>
      {/* Mesma faixa branca das outras telas do fluxo · variante sem abas. */}
      <div className={`${form.formHero} ${form.formHeroFlush}`}>
        <div className={form.formHeroContent}>
          <button type="button" className={form.formBack} onClick={leave}>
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
          onClose={() => {
            calcNoteVisible = false;
            setCalcNoteOpen(false);
          }}
          closeLabel="Dispensar aviso"
        />
      )}

      {evidenceRequired && (
        <Alert
          /* Âmbar, não azul · a falta de evidência é pendência, e o aviso na
             coluna ANEXOS usa a mesma cor. A relação entre os dois é o que faz
             o alerta explicar a marcação da coluna em vez de competir com ela.
             Vermelho fica reservado pro erro de salvamento, que tem alerta
             próprio logo abaixo. */
          color="warning"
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
              {visibleRows.map((row) => {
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
                        /* Largura medida pelo texto, em `ch` · é o que faz a
                           coluna crescer com o valor. O piso é a célula inteira,
                           pelo `min-width: 100%` do CSS: um número fixo de `ch`
                           cortava o placeholder quando a fonte escolhida é mais
                           larga que a Inter. O atributo `size` não serve · não
                           se aplica a `type="number"`. O `+1` é a folga do
                           cursor e do spinner. */
                        style={{ width: `${row.actual.length + 1}ch` }}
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

        {/* Seletor de linhas por página + contagem, como no legado. O primeiro
            degrau é 12 de propósito: é o ano inteiro numa página só, e o 10 do
            legado partia dezembro para uma segunda página sem motivo. */}
        <TableFooter id="appraisal" {...footer} />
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

      <DiscardChangesModal
        open={confirmingLeave}
        onCancel={() => setConfirmingLeave(false)}
        onConfirm={() => {
          setConfirmingLeave(false);
          navigate(backTo);
        }}
      />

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
        <Button variant="tertiary" onClick={leave}>
          Cancelar
        </Button>
        {/* Aviso de pendência continua no rodapé · ele diz o que falta ANTES do
            clique, e o botão agora não está mais travado. */}
        {rows.some(rowNeedsEvidence) && (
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
        <Button iconLeading={<Check size={16} />} onClick={handleSave} disabled={!dirty}>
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
