import { useMemo, useState } from 'react';
import { Button, DropdownMenu, EmptyState, Icon, Input, Modal, Pagination, Select } from '@smartleader/ui';
import {
  CURRENT_VALIDATOR,
  CYCLE_PEOPLE_BY_ID,
  cycleRelations,
  loadIndications,
  nowLocalIso,
  recordCrossAcceptedEvents,
  saveIndications,
} from '../../data/indications';
import {
  APPROVAL_FILTER_LABELS,
  acceptIndications,
  acceptWarnings,
  alreadyEvaluatorText,
  batchAcceptSummary,
  batchCrossText,
  buildCrossAcceptedEvents,
  crossEvaluationText,
  filterGroups,
  groupByEvaluated,
  needsAcceptConfirmation,
  needsBatchConfirmation,
  parseApprovalFilter,
  rejectIndications,
  undoIndication,
  type ApprovalFilter,
  type CyclePerson,
  type Indication,
  type IndicationContext,
} from '../../rules/indications';
import { AcceptConfirmModal } from './AcceptConfirmModal';
import { EvaluatedCard } from './EvaluatedCard';
import styles from './IndicationValidation.module.css';

const PAGE_SIZE = 10;

const APPROVAL_OPTIONS = (Object.keys(APPROVAL_FILTER_LABELS) as ApprovalFilter[]).map((value) => ({
  value,
  label: APPROVAL_FILTER_LABELS[value],
}));

/** O que está esperando a confirmação do validador. */
type Confirmation =
  | { kind: 'single'; indication: Indication; title: string; lines: string[]; confirmLabel: string }
  | { kind: 'batch'; evaluated: CyclePerson; ids: string[]; title: string; lines: string[]; confirmLabel: string };

interface IndicationValidationContentProps {
  evaluationId: string;
}

/**
 * Corpo da validação de UMA avaliação · montado com `key` pela avaliação aberta,
 * então busca, filtro e página recomeçam a cada abertura. As indicações vêm do
 * store do módulo e cada ação grava de volta (`saveIndications`), por isso
 * fechar e abrir de novo mantém as validações.
 */
function IndicationValidationContent({ evaluationId }: IndicationValidationContentProps) {
  const [indications, setIndications] = useState<Indication[]>(() => loadIndications(evaluationId));
  const [query, setQuery] = useState('');
  const [approval, setApproval] = useState<ApprovalFilter>('all');
  const [page, setPage] = useState(1);
  /* O conteúdo fica guardado depois de fechar, pra a saída do modal não piscar vazia. */
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const relations = useMemo(() => cycleRelations(evaluationId), [evaluationId]);
  const context: IndicationContext = useMemo(() => ({ relations, indications }), [relations, indications]);

  const visible = useMemo(
    () => filterGroups(groupByEvaluated(indications, CYCLE_PEOPLE_BY_ID), { query, approval }),
    [indications, query, approval],
  );
  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageGroups = visible.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const from = visible.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const to = Math.min(currentPage * PAGE_SIZE, visible.length);

  function personName(id: string): string {
    return CYCLE_PEOPLE_BY_ID.get(id)?.name ?? '';
  }

  function commit(next: Indication[]) {
    setIndications(next);
    saveIndications(evaluationId, next);
  }

  /** Aceita e registra no log os aceites com cruzamento (contexto de ANTES do aceite). */
  function accept(ids: string[], mode: 'single' | 'batch') {
    const resolution = { at: nowLocalIso(), by: CURRENT_VALIDATOR };
    const accepted = indications.filter((item) => ids.includes(item.id) && item.status === 'pending');
    recordCrossAcceptedEvents(buildCrossAcceptedEvents(accepted, context, mode, resolution));
    commit(acceptIndications(indications, ids, resolution));
  }

  function openConfirmation(next: Confirmation) {
    setConfirmation(next);
    setConfirmOpen(true);
  }

  function handleAccept(indication: Indication) {
    const warnings = acceptWarnings(indication, context);
    if (!needsAcceptConfirmation(warnings)) {
      accept([indication.id], 'single');
      return;
    }
    const evaluatedName = personName(indication.evaluatedId);
    const indicatedName = personName(indication.indicatedId);
    const lines = [
      ...(warnings.cross ? [crossEvaluationText(warnings.cross, evaluatedName, indicatedName)] : []),
      ...(warnings.alreadyEvaluator ? [alreadyEvaluatorText(evaluatedName, indicatedName)] : []),
    ];
    openConfirmation({
      kind: 'single',
      indication,
      title: warnings.cross ? 'Aceitar indicação com avaliação cruzada?' : 'Aceitar indicação?',
      lines,
      confirmLabel: warnings.cross ? 'Aceitar mesmo assim' : 'Aceitar',
    });
  }

  function handleAcceptAll(evaluated: CyclePerson) {
    const summary = batchAcceptSummary(evaluated.id, context);
    const ids = summary.targets.map((item) => item.id);
    if (!needsBatchConfirmation(summary)) {
      accept(ids, 'batch');
      return;
    }
    openConfirmation({
      kind: 'batch',
      evaluated,
      ids,
      title: `Aceitar todas as indicações de ${evaluated.name}?`,
      lines: [
        batchCrossText(
          summary.crossed.length,
          summary.targets.length,
          summary.crossed.map((item) => personName(item.indicatedId)),
        ),
      ],
      confirmLabel: 'Aceitar todas',
    });
  }

  function handleConfirm() {
    if (!confirmation) return;
    if (confirmation.kind === 'single') accept([confirmation.indication.id], 'single');
    else accept(confirmation.ids, 'batch');
    setConfirmOpen(false);
  }

  function handleReject(indication: Indication) {
    commit(rejectIndications(indications, [indication.id], { at: nowLocalIso(), by: CURRENT_VALIDATOR }));
  }

  function handleRejectAll(evaluated: CyclePerson) {
    const ids = indications
      .filter((item) => item.evaluatedId === evaluated.id && item.status === 'pending')
      .map((item) => item.id);
    commit(rejectIndications(indications, ids, { at: nowLocalIso(), by: CURRENT_VALIDATOR }));
  }

  function handleUndo(indication: Indication) {
    commit(undoIndication(indications, indication.id));
  }

  function handleApprovalChange(value: string) {
    const next = parseApprovalFilter(value);
    if (!next) return;
    setApproval(next);
    setPage(1);
  }

  return (
    <div className={styles.content}>
      <div className={styles.toolbar}>
        <div className={styles.search}>
          <Input
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            placeholder="Pesquisar pelo nome do avaliado"
            aria-label="Pesquisar pelo nome do avaliado"
            iconLeading={<Icon name="search-lg" size={20} />}
          />
        </div>
        <div className={styles.approval}>
          <label htmlFor="indication-approval-filter" className={styles.approvalLabel}>
            Situação de aprovação:
          </label>
          <div className={styles.approvalSelect}>
            <Select
              id="indication-approval-filter"
              ariaLabel="Situação de aprovação"
              searchable={false}
              options={APPROVAL_OPTIONS}
              value={approval}
              onChange={handleApprovalChange}
            />
          </div>
        </div>
        <div className={styles.toolbarEnd}>
          {/* Relatórios só visuais por enquanto. */}
          <DropdownMenu
            trigger={
              <Button variant="secondary" iconTrailing={<Icon name="chevron-down" size={20} />}>
                Ações
              </Button>
            }
            items={[
              { id: 'report', label: 'Relatório de indicação', icon: <Icon name="download-01" size={16} /> },
              { id: 'report-empty', label: 'Relatório sem indicações', icon: <Icon name="download-01" size={16} /> },
            ]}
          />
        </div>
      </div>

      {pageGroups.length === 0 ? (
        <EmptyState
          icon={<Icon name="search-lg" size={24} />}
          title="Nenhuma indicação encontrada"
          subtitle="Ajuste a busca ou a situação de aprovação para ver outros avaliados."
        />
      ) : (
        <ul className={styles.list}>
          {pageGroups.map((group) => (
            <EvaluatedCard
              key={group.evaluated.id}
              group={group}
              context={context}
              people={CYCLE_PEOPLE_BY_ID}
              onAccept={handleAccept}
              onReject={handleReject}
              onUndo={handleUndo}
              onAcceptAll={handleAcceptAll}
              onRejectAll={handleRejectAll}
            />
          ))}
        </ul>
      )}

      {visible.length > 0 && (
        <Pagination
          variant="aligned-right"
          page={currentPage}
          totalPages={totalPages}
          onPageChange={setPage}
          resultsLabel={`${from}-${to} de ${visible.length}`}
        />
      )}

      <AcceptConfirmModal
        open={confirmOpen}
        title={confirmation?.title ?? ''}
        lines={confirmation?.lines ?? []}
        confirmLabel={confirmation?.confirmLabel ?? ''}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleConfirm}
      />
    </div>
  );
}

interface IndicationValidationModalProps {
  open: boolean;
  /** Última avaliação aberta · continua preenchida depois de fechar, pra a saída não piscar vazia. */
  evaluationId: string | null;
  /** Muda a cada abertura, pra o corpo recomeçar (busca, filtro, página). */
  openKey: number;
  onClose: () => void;
}

/**
 * "Validação das Indicações" em tela cheia, aberta pela coluna Indicações da
 * lista de ciclos. Fica montado pra manter a animação do Modal do DS; o corpo é
 * que remonta a cada abertura.
 */
export function IndicationValidationModal({ open, evaluationId, openKey, onClose }: IndicationValidationModalProps) {
  return (
    <Modal open={open} onClose={onClose} title="Validação das Indicações" size="full">
      {evaluationId !== null && (
        <IndicationValidationContent key={`${evaluationId}-${openKey}`} evaluationId={evaluationId} />
      )}
    </Modal>
  );
}
