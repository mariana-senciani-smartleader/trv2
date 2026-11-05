import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router';
import {
  Alert,
  Avatar,
  Badge,
  Button,
  DropdownMenu,
  EmptyState,
  Icon,
  Input,
  Modal,
  Pagination,
  Popover,
  Select,
  Table,
  Tag,
  Textarea,
  Tooltip,
  type TableColumn,
} from '@smartleader/ui';
import { recordCrossAcceptedEvents } from '../data/crossEvaluationLog';
import { PEOPLE, findPerson } from '../data/people';
import { nowStamp, updateIndications } from '../data/store';
import {
  acceptWarnings,
  alreadyEvaluatorText,
  batchCrossText,
  buildCrossAcceptedEvents,
  crossEvaluationText,
  crossedTargets,
  findCrossEvaluation,
  needsAcceptConfirmation,
  parseStatusFilter,
  statusFilterCounts,
  statusFilteredGroups,
  STATUS_FILTERS,
  STATUS_FILTER_LABELS,
  type AcceptWarnings,
  type StatusFilter,
} from '../rules/crossEvaluation';
import {
  EVENT_LABELS,
  alreadyEvaluator,
  bulkTargets,
  detailLine,
  firstName,
  formatPeriodDate,
  formatStamp,
  historyPermissions,
  initialsOf,
  reachedLimit,
  relationOf,
  resolveItems,
  roleLine,
  saveNotification,
  slotsAfterUndo,
  visibleIndications,
  type ValidationWindow,
  type Validator,
} from '../rules/indications';
import type { IndicationToast } from '../feedback';
import type { EvaluationIndications, Indication, IndicationItem, IndicationStatus } from '../types';
import { FIXED_WIDTHS, historyLayout } from './historyLayout';
import { SmartFilterSheet } from './SmartFilterSheet';
import { WarningFlag } from './WarningFlag';
import {
  activeFilterCount,
  applySmartFilter,
  categoriesFor,
  filtersFromParams,
  isCategoryActive,
  writeFiltersToParams,
  type IndicationFilters,
} from './smartFilter';
import styles from './history.module.css';

const PAGE_SIZE = 10;

interface IndicationsHistoryProps {
  data: EvaluationIndications;
  validator: Validator;
  period: ValidationWindow;
  evaluationActive: boolean;
  toast: IndicationToast;
}

interface Row {
  indication: Indication;
  item: IndicationItem;
}

type Pending =
  | { kind: 'accept'; row: Row; warnings: AcceptWarnings }
  | { kind: 'accept-pending'; indication: Indication; ids: string[]; crossedIds: string[] }
  | { kind: 'undo-rejection'; row: Row; acceptedIds: string[] }
  | { kind: 'notify'; indication: Indication };

/**
 * Nova · histórico completo das indicações (card 86abjq1m4). Uma tabela por
 * avaliado com todo indicado que ele já teve, inclusive os rejeitados que ele
 * trocou, e os dados que distinguem homônimos (nome completo, cargo, área,
 * unidade; e-mail e matrícula no tooltip). O admin desfaz rejeições a qualquer
 * momento com o ciclo aberto, e a pessoa volta a ser indicável.
 */
export function IndicationsHistory({ data, validator, period, evaluationActive, toast }: IndicationsHistoryProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [page, setPage] = useState(1);
  const [pending, setPending] = useState<Pending | null>(null);
  const [message, setMessage] = useState('');
  const [messageError, setMessageError] = useState('');

  const [smartOpen, setSmartOpen] = useState(false);

  /* Largura da área das tabelas · decide se Cargo e Área ficam juntas ou separadas. */
  const [groupsElement, setGroupsElement] = useState<HTMLDivElement | null>(null);
  const [groupsWidth, setGroupsWidth] = useState(0);
  useEffect(() => {
    if (!groupsElement) return;
    const observer = new ResizeObserver(([entry]) => setGroupsWidth(Math.floor(entry.contentRect.width)));
    observer.observe(groupsElement);
    return () => observer.disconnect();
  }, [groupsElement]);
  const [searchParams, setSearchParams] = useSearchParams();

  const can = historyPermissions(validator, period, evaluationActive);

  /* Filtro Smart · opções tiradas do que o validador enxerga; o filtro mora na
     URL (`?area=…&seen=seen-only`), como em Metas em massa. */
  const categories = useMemo(
    () => categoriesFor(visibleIndications(data, validator, PEOPLE, '', 'all'), PEOPLE, validator),
    [data, validator],
  );
  const smartFilters = useMemo<IndicationFilters>(
    () => filtersFromParams(searchParams, categories),
    [searchParams, categories],
  );
  const applyFilters = (next: IndicationFilters) => {
    setSearchParams(writeFiltersToParams(searchParams, next, categories), { replace: true });
    setPage(1);
  };
  const filterCount = activeFilterCount(smartFilters, categories);
  /* Uma tag por valor aplicado · "Área do avaliado: Comercial". */
  const activeTags = categories
    .filter((category) => isCategoryActive(smartFilters, category))
    .flatMap((category) =>
      (smartFilters[category.id] ?? []).map((value) => ({
        key: `${category.id}:${value}`,
        label: `${category.label}: ${category.options.find((option) => option.value === value)?.label ?? value}`,
        remove: () =>
          applyFilters({
            ...smartFilters,
            [category.id]: (smartFilters[category.id] ?? []).filter((item) => item !== value),
          }),
      })),
    );

  /* Tabela, abas e paginação leem o recorte; as ações gravam sobre `data`. */
  const scoped = applySmartFilter(data, smartFilters, PEOPLE);
  /* Status num dropdown, um por vez · "Avaliação cruzada" (card 86ajjhzty) sai da avaliação inteira, não do recorte. */
  const groups = statusFilteredGroups(scoped, data, validator, PEOPLE, search, filter);
  const counts = statusFilterCounts(scoped, data, validator, PEOPLE, search);
  /* Pendentes no recorte atual (busca + Filtro Smart), ao lado do filtro de status. */
  const pendingTotal = counts.pending;
  const totalPages = Math.max(1, Math.ceil(groups.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageGroups = groups.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const from = groups.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const to = Math.min(currentPage * PAGE_SIZE, groups.length);

  function resolve(
    indication: Indication,
    ids: string[],
    status: IndicationStatus | null,
    success?: string,
    mode: 'single' | 'batch' = 'single',
  ) {
    if (ids.length === 0) return;
    const at = nowStamp();
    const result = resolveItems(data, indication.id, ids, status, validator.name, at);
    if (result.error) {
      toast.show({ message: result.error, variant: 'error' });
      return;
    }
    /* Aceite com avaliação cruzada fica no log (card 86ajjhzty) · dados de antes do aceite. */
    if (status === 'accepted') {
      recordCrossAcceptedEvents(buildCrossAcceptedEvents(data, indication, ids, mode, validator.name, at, PEOPLE));
    }
    updateIndications(data.evaluationId, () => result.data);
    if (success) toast.show({ message: success });
  }

  /* Avaliação cruzada e "já é avaliador" pedem confirmação · uma só quando os dois valem. */
  function accept(row: Row) {
    const warnings = acceptWarnings(data, row.indication.evaluatedId, row.item.indicatedId, PEOPLE);
    if (needsAcceptConfirmation(warnings)) setPending({ kind: 'accept', row, warnings });
    else resolve(row.indication, [row.item.indicatedId], 'accepted');
  }

  /* "Aceitar pendentes" confirma quando algum indicado tem avaliação cruzada; sem cruzamento segue direto. */
  function acceptPending(indication: Indication, ids: string[]) {
    const crossedIds = crossedTargets(data, indication, ids, PEOPLE);
    if (crossedIds.length > 0) setPending({ kind: 'accept-pending', indication, ids, crossedIds });
    else resolve(indication, ids, 'accepted', 'Indicações pendentes aceitas.', 'batch');
  }

  function openNotify(indication: Indication) {
    setPending({ kind: 'notify', indication });
    setMessage(indication.notification);
    setMessageError('');
  }

  function sendNotification(indication: Indication) {
    if (message.trim() === '') {
      setMessageError('Escreva a mensagem para o avaliado.');
      return;
    }
    updateIndications(data.evaluationId, (current) => saveNotification(current, indication.id, message.trim()));
    setPending(null);
    toast.show({ message: 'Notificação enviada. O avaliado recebe a mensagem por e-mail e notificação.' });
  }

  function report() {
    toast.show({
      message: 'Seu relatório está sendo processado. O download vai iniciar automaticamente quando o arquivo estiver pronto.',
      variant: 'info',
    });
  }

  function personCell({ item, indication }: Row) {
    const person = findPerson(item.indicatedId);
    const name = person?.name ?? item.indicatedId;
    const leader = person?.leaderId ? findPerson(person.leaderId)?.name : undefined;
    /* "Já é avaliador" (card 86ajjhzty) fica fora do tooltip da pessoa, pra os dois não abrirem juntos. */
    const evaluatedName = findPerson(indication.evaluatedId)?.name ?? indication.evaluatedId;
    return (
      <span className={styles.personCell}>
        <Tooltip
          text={name}
          supportingText={`E-mail: ${person?.email ?? '-'} · Matrícula: ${person?.registration ?? '-'}${leader ? ` · Líder: ${leader}` : ''}`}
        >
          <span className={styles.person}>
            <Avatar size="sm" src={person?.avatarUrl} initials={initialsOf(name)} alt={name} />
            <span className={styles.personText}>
              <span className={styles.personName}>{name}</span>
              <span className={styles.personMeta}>{roleLine(person)}</span>
            </span>
          </span>
        </Tooltip>
        {alreadyEvaluator(data, indication.evaluatedId, item.indicatedId) && (
          <span className={styles.personFlag}>
            <WarningFlag label="Já é avaliador" detail={alreadyEvaluatorText(evaluatedName, name)} tone="already-evaluator" />
          </span>
        )}
      </span>
    );
  }

  /* "Avaliação cruzada" (card 86ajjhzty) · aparece em qualquer status, pra quem desfaz também ver. */
  function crossFlag({ item, indication }: Row) {
    const cross = findCrossEvaluation(data, indication.evaluatedId, item.indicatedId, PEOPLE);
    if (!cross) return null;
    const evaluatedName = findPerson(indication.evaluatedId)?.name ?? indication.evaluatedId;
    const indicatedName = findPerson(item.indicatedId)?.name ?? item.indicatedId;
    return (
      <WarningFlag
        label="Avaliação cruzada"
        detail={crossEvaluationText(cross, evaluatedName, indicatedName)}
        tone="cross"
      />
    );
  }

  function statusCell(row: Row) {
    const { item } = row;
    if (item.status === null) {
      return (
        <span className={styles.status}>
          <Badge size="sm" color="warning" icon="dot">
            Pendente
          </Badge>
          {crossFlag(row)}
        </span>
      );
    }
    const accepted = item.status === 'accepted';
    return (
      <span className={styles.status}>
        <Badge size="sm" color={accepted ? 'success' : 'error'} icon="dot">
          {accepted ? 'Aceita' : 'Rejeitada'}
        </Badge>
        {crossFlag(row)}
        {item.unallowed && (
          <Tooltip text="Rejeição vista pelo avaliado">
            <Badge size="sm" color="blue">
              Avaliado ciente
            </Badge>
          </Tooltip>
        )}
      </span>
    );
  }

  function decisionCell({ item }: Row) {
    if (!item.resolvedAt) return <span className={styles.muted}>Aguardando validação</span>;
    return (
      <span className={styles.decision}>
        <span>{item.resolvedBy ?? '-'}</span>
        <span className={styles.muted}>{formatStamp(item.resolvedAt)}</span>
      </span>
    );
  }

  function historyButton({ item }: Row) {
    const name = findPerson(item.indicatedId)?.name ?? item.indicatedId;
    return (
      <Popover
        placement="bottom-end"
        maxWidth={340}
        trigger={
          <Button variant="tertiary" size="sm" iconOnly aria-label={`Histórico de ${name}`}>
            <Icon name="file-06" size={16} />
          </Button>
        }
      >
        <div className={styles.timeline}>
          <span className={styles.timelineTitle}>Histórico de {name}</span>
          <ol className={styles.timelineList}>
            {[...item.history].reverse().map((event, index) => (
              <li key={`${event.kind}-${event.at}-${index}`} className={styles.timelineItem}>
                <span className={styles.timelineEvent}>{EVENT_LABELS[event.kind]}</span>
                <span className={styles.muted}>
                  {event.by} · {formatStamp(event.at)}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </Popover>
    );
  }

  /* Coluna "Aceite" · a decisão sobre o indicado e as reversões dela. */
  function acceptanceCell(row: Row) {
    const { item, indication } = row;
    const name = findPerson(item.indicatedId)?.name ?? item.indicatedId;
    let main: ReactNode = null;

    if (item.status === null && can.resolve) {
      main = reachedLimit(data, item.indicatedId) ? (
        <Tooltip text="O número máximo de indicações para este avaliador foi atingido">
          <span className={styles.limit}>
            <Icon name="alert-circle" size={16} />
            Limite atingido
          </span>
        </Tooltip>
      ) : (
        <>
          <Tooltip text="Rejeitar">
            <Button
              variant="destructive-secondary"
              size="sm"
              iconOnly
              onClick={() => resolve(indication, [item.indicatedId], 'rejected')}
              aria-label={`Rejeitar ${name}`}
            >
              <Icon name="x" size={16} />
            </Button>
          </Tooltip>
          <Tooltip text="Aceitar">
            <Button variant="secondary" size="sm" iconOnly onClick={() => accept(row)} aria-label={`Aceitar ${name}`}>
              <Icon name="check" size={16} />
            </Button>
          </Tooltip>
        </>
      );
    }
    if (item.status === 'rejected' && can.undoRejection) {
      main = (
        <Tooltip text="Desfazer rejeição">
          <Button
            variant="secondary"
            size="sm"
            iconLeading={<Icon name="reverse-left" size={16} />}
            aria-label={`Desfazer rejeição de ${name}`}
            onClick={() =>
              setPending({
                kind: 'undo-rejection',
                row,
                acceptedIds: indication.items.filter((entry) => entry.status === 'accepted').map((entry) => entry.indicatedId),
              })
            }
          >
            Desfazer
          </Button>
        </Tooltip>
      );
    }
    if (item.status === 'accepted' && can.undoAccept) {
      main = (
        <Tooltip text="Desfazer aceite">
          <Button
            variant="tertiary"
            size="sm"
            iconLeading={<Icon name="reverse-left" size={16} />}
            aria-label={`Desfazer aceite de ${name}`}
            onClick={() => resolve(indication, [item.indicatedId], null, 'Aceite desfeito. A indicação voltou para Pendente.')}
          >
            Desfazer
          </Button>
        </Tooltip>
      );
    }

    return <span className={styles.actions}>{main}</span>;
  }

  /* Grade igual em todas as tabelas (uma por avaliado): as larguras saem de
     `historyLayout`, calculadas sobre a largura da área, e são as mesmas em
     todas as caixas. Com pouco espaço, Matrícula e Unidade viram uma coluna. */
  const layout = historyLayout(groupsWidth);
  const unitOf = (row: Row) => findPerson(row.item.indicatedId)?.unit ?? '-';
  const registrationOf = (row: Row) => findPerson(row.item.indicatedId)?.registration ?? '-';
  const roleColumns: TableColumn<Row>[] =
    layout.kind === 'split'
      ? [
          { key: 'registration', header: 'Matrícula', width: layout.registration, render: registrationOf },
          { key: 'unit', header: 'Unidade', width: layout.unit, wrap: true, render: unitOf },
        ]
      : [
          {
            key: 'role',
            header: 'Matrícula · Unidade',
            width: layout.role,
            wrap: true,
            render: (row) => (
              <span className={styles.decision}>
                <span>{registrationOf(row)}</span>
                <span className={styles.muted}>{unitOf(row)}</span>
              </span>
            ),
          },
        ];
  const columns: TableColumn<Row>[] = [
    { key: 'person', header: 'Indicado', width: layout.person, wrap: true, render: personCell },
    ...roleColumns,
    {
      key: 'relation',
      header: 'Relação',
      width: FIXED_WIDTHS.relation,
      render: ({ item, indication }) => relationOf(findPerson(item.indicatedId), findPerson(indication.evaluatedId)),
    },
    { key: 'decision', header: 'Validado por', width: layout.decision, wrap: true, render: decisionCell },
    { key: 'status', header: 'Status', width: FIXED_WIDTHS.status, render: statusCell },
    { key: 'acceptance', header: 'Aceite', width: FIXED_WIDTHS.acceptance, render: acceptanceCell },
    { key: 'history', header: 'Histórico', width: FIXED_WIDTHS.history, align: 'center', render: historyButton },
  ];

  function groupHeader(indication: Indication) {
    const evaluated = findPerson(indication.evaluatedId);
    const name = evaluated?.name ?? indication.evaluatedId;
    const pendingCount = indication.items.filter((item) => item.status === null).length;
    const bulk = bulkTargets(data, indication);
    const hasRejected = indication.items.some((item) => item.status === 'rejected');
    return (
      <div className={styles.groupHeader}>
        <div className={styles.groupWho}>
          <Avatar size="md" src={evaluated?.avatarUrl} initials={initialsOf(name)} alt={name} />
          <div className={styles.groupText} title={[name, detailLine(evaluated)].filter(Boolean).join(' · ')}>
            <span className={styles.groupName}>{name}</span>
            <span className={styles.muted}>{detailLine(evaluated)}</span>
          </div>
          <Badge size="sm" color="gray">
            {indication.items.length} {indication.items.length === 1 ? 'indicação' : 'indicações'}
          </Badge>
          {pendingCount > 0 && (
            <Badge size="sm" color="warning">
              {pendingCount} {pendingCount === 1 ? 'pendente' : 'pendentes'}
            </Badge>
          )}
        </div>
        <div className={styles.groupActions}>
          {evaluationActive && hasRejected && (
            <Button variant="secondary" size="sm" iconLeading={<Icon name="mail-01" size={16} />} onClick={() => openNotify(indication)}>
              Notificar
            </Button>
          )}
          {can.resolve && bulk.length > 0 && (
            <>
              {/* CTA primário sempre à direita. */}
              <Button
                variant="destructive-secondary"
                size="sm"
                onClick={() => resolve(indication, bulk, 'rejected', 'Indicações pendentes rejeitadas.')}
              >
                Rejeitar pendentes
              </Button>
              <Button variant="primary" size="sm" onClick={() => acceptPending(indication, bulk)}>
                Aceitar pendentes
              </Button>
            </>
          )}
        </div>
      </div>
    );
  }

  const confirmRow = pending && (pending.kind === 'accept' || pending.kind === 'undo-rejection') ? pending.row : null;
  const confirmPerson = confirmRow ? findPerson(confirmRow.item.indicatedId) : undefined;
  const confirmEvaluated = confirmRow ? findPerson(confirmRow.indication.evaluatedId) : undefined;
  /* Confirmação do aceite · avaliação cruzada (card 86ajjhzty) e o "já é avaliador" da produção numa só. */
  const acceptCross = pending?.kind === 'accept' ? pending.warnings.cross : null;
  const acceptLines =
    pending?.kind === 'accept'
      ? [
          ...(acceptCross ? [crossEvaluationText(acceptCross, confirmEvaluated?.name ?? '', confirmPerson?.name ?? '')] : []),
          ...(pending.warnings.alreadyEvaluator
            ? [`${confirmPerson?.name ?? ''} já é um avaliador para ${firstName(confirmEvaluated?.name ?? '')}.`]
            : []),
        ]
      : [];
  /* Indicação ao vivo · o modal gerencia os aceitos e o aviso recalcula a cada ação. */
  const liveIndication = confirmRow
    ? (data.indications.find((entry) => entry.id === confirmRow.indication.id) ?? confirmRow.indication)
    : null;
  const overflow =
    pending?.kind === 'undo-rejection' && confirmRow && liveIndication
      ? slotsAfterUndo(liveIndication, confirmRow.item.indicatedId, data.config)
      : null;
  const managed =
    pending?.kind === 'undo-rejection' && liveIndication
      ? liveIndication.items.filter((entry) => pending.acceptedIds.includes(entry.indicatedId))
      : [];

  /* Linha da lista de aceitos no modal de desfazer rejeição. */
  function managedRow(item: IndicationItem) {
    if (!liveIndication) return null;
    const person = findPerson(item.indicatedId);
    const name = person?.name ?? item.indicatedId;
    let action: ReactNode = null;
    if (item.status === 'accepted') {
      action = (
        <Button
          variant="secondary"
          size="sm"
          iconLeading={<Icon name="reverse-left" size={16} />}
          onClick={() => resolve(liveIndication, [item.indicatedId], null)}
        >
          Desfazer aceite
        </Button>
      );
    } else if (item.status === null) {
      action = (
        <>
          <Button variant="destructive-secondary" size="sm" onClick={() => resolve(liveIndication, [item.indicatedId], 'rejected')}>
            Rejeitar
          </Button>
          <Button variant="secondary" size="sm" onClick={() => resolve(liveIndication, [item.indicatedId], 'accepted')}>
            Aceitar
          </Button>
        </>
      );
    }
    return (
      <li key={item.indicatedId} className={styles.managedRow}>
        <span className={styles.person}>
          <Avatar size="sm" src={person?.avatarUrl} initials={initialsOf(name)} alt={name} />
          <span className={styles.personText}>
            <span className={styles.personName}>{name}</span>
            <span className={styles.personMeta}>{detailLine(person)}</span>
          </span>
        </span>
        <span className={styles.managedSide}>
          {statusCell({ indication: liveIndication, item })}
          <span className={styles.actions}>{action}</span>
        </span>
      </li>
    );
  }

  return (
    <>
      <div className={styles.toolbar}>
        <div className={styles.search}>
          <Input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Buscar nome, cargo ou matrícula"
            aria-label="Buscar avaliado ou indicado"
            iconTrailing={<Icon name="search-lg" size={20} />}
          />
        </div>
        <Button
          variant="secondary"
          iconLeading={<Icon name="filter-lines" size={20} />}
          iconTrailing={
            filterCount > 0 ? (
              <Badge size="sm" color="brand">
                {filterCount}
              </Badge>
            ) : undefined
          }
          onClick={() => setSmartOpen(true)}
        >
          Filtro Smart
        </Button>
        <div className={styles.statusFilter}>
          <Select
            id="indication-status-filter"
            ariaLabel="Status da indicação"
            searchable={false}
            value={filter}
            onChange={(value) => {
              const next = parseStatusFilter(value);
              if (!next) return;
              setFilter(next);
              setPage(1);
            }}
            options={STATUS_FILTERS.map((value) => ({ value, label: `${STATUS_FILTER_LABELS[value]} (${counts[value]})` }))}
          />
        </div>
        <span className={styles.pendingTotal} aria-live="polite">
          {pendingTotal === 0 ? 'Sem pendências' : `${pendingTotal} ${pendingTotal === 1 ? 'pendente' : 'pendentes'}`}
        </span>
        <div className={styles.toolbarEnd}>
          <DropdownMenu
            placement="bottom-end"
            trigger={
              <Button variant="secondary" iconTrailing={<Icon name="chevron-down" size={20} />}>
                Ações
              </Button>
            }
            items={[
              { id: 'report', label: 'Relatório de indicação', icon: <Icon name="download-01" size={16} />, onSelect: report },
              { id: 'report-missing', label: 'Relatório sem indicações', icon: <Icon name="download-01" size={16} />, onSelect: report },
            ]}
          />
        </div>
      </div>

      {activeTags.length > 0 && (
        <div className={styles.activeFilters} aria-label="Filtros aplicados">
          <span className={styles.activeFiltersLabel}>Filtros:</span>
          {activeTags.map((tag) => (
            <Tag key={tag.key} size="md" action="xClose" onClose={tag.remove}>
              {tag.label}
            </Tag>
          ))}
          <Button variant="link-gray" size="sm" onClick={() => applyFilters({})}>
            Limpar filtros
          </Button>
        </div>
      )}

      {!evaluationActive && (
        <Alert color="gray" title="Ciclo encerrado. As indicações ficam disponíveis só para consulta." />
      )}
      {evaluationActive && period !== 'open' && validator.kind === 'admin' && (
        <Alert
          color="brand"
          icon={<Icon name="calendar" size={20} />}
          title={`O período de validação dos líderes é de ${formatPeriodDate(data.config.validationStart)} até ${formatPeriodDate(data.config.validationEnd)}.`}
          description="Como administrador, você valida e desfaz decisões enquanto o ciclo estiver aberto."
        />
      )}
      {evaluationActive && period !== 'open' && validator.kind === 'leader' && (
        <Alert
          color="warning"
          icon={<Icon name="calendar" size={20} />}
          title={`O período para validar as indicações é de ${formatPeriodDate(data.config.validationStart)} até ${formatPeriodDate(data.config.validationEnd)}.`}
        />
      )}

      {pageGroups.length === 0 ? (
        <div className={styles.empty}>
          <EmptyState
            icon={<Icon name="search-lg" size={24} />}
            title="Nenhuma indicação encontrada"
            subtitle="Ajuste a busca ou o status para ver outras indicações."
          />
        </div>
      ) : (
        <div ref={setGroupsElement} className={styles.groups}>
          {pageGroups.map(({ indication, items }) => (
            <Table
              key={indication.id}
              size="sm"
              header={groupHeader(indication)}
              columns={columns}
              data={items.map((item) => ({ indication, item }))}
              rowKey={(row) => row.item.indicatedId}
            />
          ))}
        </div>
      )}

      {groups.length > 0 && (
        <div className={styles.pagination}>
          <Pagination
            variant="aligned-right"
            page={currentPage}
            totalPages={totalPages}
            onPageChange={setPage}
            resultsLabel={`${from}-${to} de ${groups.length} avaliados`}
          />
        </div>
      )}

      {pending?.kind === 'accept' && confirmRow && (
        <Modal
          open
          onClose={() => setPending(null)}
          size={acceptCross ? 'md' : 'sm'}
          featuredIcon={<Icon name={acceptCross ? 'alert-triangle' : 'alert-circle'} size={24} />}
          featuredIconVariant="warning"
          title={acceptCross ? 'Aceitar indicação com avaliação cruzada?' : 'Aprovar indicação?'}
          subtitle={
            acceptLines.length > 1 ? (
              <ul className={styles.confirmList}>
                {acceptLines.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            ) : (
              acceptLines[0]
            )
          }
          actions={
            <>
              <Button variant="secondary" onClick={() => setPending(null)}>
                Cancelar
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  resolve(confirmRow.indication, [confirmRow.item.indicatedId], 'accepted');
                  setPending(null);
                }}
              >
                {acceptCross ? 'Aceitar mesmo assim' : 'Aprovar'}
              </Button>
            </>
          }
        />
      )}

      {pending?.kind === 'accept-pending' && (
        <Modal
          open
          onClose={() => setPending(null)}
          size="md"
          featuredIcon={<Icon name="alert-triangle" size={24} />}
          featuredIconVariant="warning"
          title={`Aceitar as indicações pendentes de ${findPerson(pending.indication.evaluatedId)?.name ?? ''}?`}
          subtitle={batchCrossText(
            pending.ids.length,
            pending.crossedIds.map((id) => findPerson(id)?.name ?? id),
          )}
          actions={
            <>
              <Button variant="secondary" onClick={() => setPending(null)}>
                Cancelar
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  resolve(pending.indication, pending.ids, 'accepted', 'Indicações pendentes aceitas.', 'batch');
                  setPending(null);
                }}
              >
                Aceitar pendentes
              </Button>
            </>
          }
        />
      )}

      {pending?.kind === 'undo-rejection' && confirmRow && (
        <Modal
          open
          onClose={() => setPending(null)}
          size="xl"
          featuredIcon={<Icon name="reverse-left" size={24} />}
          title="Desfazer rejeição?"
          subtitle={`A indicação de ${confirmPerson?.name ?? ''} retornará ao status Pendente e ficará disponível para aprovação. ${confirmEvaluated?.name ?? ''} poderá indicar este avaliador novamente e não receberá notificação sobre a alteração.`}
          actions={
            <>
              <Button variant="secondary" onClick={() => setPending(null)}>
                Cancelar
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  resolve(
                    confirmRow.indication,
                    [confirmRow.item.indicatedId],
                    null,
                    'Rejeição desfeita. A indicação retornou ao status Pendente.',
                  );
                  setPending(null);
                }}
              >
                Desfazer rejeição
              </Button>
            </>
          }
        >
          {pending.acceptedIds.length > 0 && (overflow?.exceeds || managed.some((item) => item.status !== 'accepted')) && (
            <div className={styles.manage}>
              {overflow?.exceeds ? (
                <Alert
                  color="warning"
                  title={`${confirmEvaluated?.name ?? ''} ficará com ${overflow.after} indicações ativas, acima do limite de ${overflow.max} definido para esta avaliação.`}
                  description="Para respeitar o limite, desfaça o aceite de uma das indicações abaixo e, em seguida, rejeite-a. A vaga é liberada somente após a rejeição."
                />
              ) : (
                <Alert color="success" title="A quantidade de indicações está dentro do limite desta avaliação." />
              )}
              <span className={styles.manageTitle}>Indicações aceitas de {confirmEvaluated?.name ?? ''}</span>
              <ul className={styles.managedList}>{managed.map(managedRow)}</ul>
            </div>
          )}
          {pending.acceptedIds.length === 0 && overflow?.exceeds && (
            <Alert
              color="warning"
              title={`${confirmEvaluated?.name ?? ''} ficará com ${overflow.after} indicações ativas, acima do limite de ${overflow.max} definido para esta avaliação.`}
              description="Para respeitar o limite, rejeite uma das indicações pendentes deste avaliado."
            />
          )}
        </Modal>
      )}

      {pending?.kind === 'notify' && (
        <Modal
          open
          onClose={() => setPending(null)}
          size="md"
          featuredIcon={<Icon name="mail-01" size={24} />}
          title="Mensagem de Notificação"
          subtitle={`${findPerson(pending.indication.evaluatedId)?.name ?? ''} recebe a mensagem por e-mail e notificação.`}
          actions={
            <>
              <Button variant="secondary" onClick={() => setPending(null)}>
                Cancelar
              </Button>
              <Button variant="destructive-primary" onClick={() => sendNotification(pending.indication)}>
                Enviar
              </Button>
            </>
          }
        >
          <Textarea
            id="indication-history-notification"
            label="Mensagem"
            required
            rows={6}
            value={message}
            error={messageError || undefined}
            onChange={(event) => {
              setMessage(event.target.value);
              if (messageError) setMessageError('');
            }}
          />
        </Modal>
      )}
      <SmartFilterSheet
        open={smartOpen}
        onClose={() => setSmartOpen(false)}
        onApply={applyFilters}
        applied={smartFilters}
        categories={categories}
      />
    </>
  );
}
