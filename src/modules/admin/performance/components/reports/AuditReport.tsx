import type { To } from 'react-router';
import { useState } from 'react';
import {
  AvatarLabelGroup,
  Badge,
  EmptyState,
  Icon,
  Input,
  Sheet,
  Table,
  type BadgeColor,
  type TableColumn,
} from '@smartleader/ui';
import {
  CONFIG_AUDIT,
  PARTICIPANTS_AUDIT,
  REPORT_STEPS,
  STEP_AUDIT,
  type ConfigAuditRow,
  type ParticipantsAuditRow,
  type StepAuditRow,
} from '../../data/reports';
import { REPORT_ACCESS, STATUS_LABELS, formatDateTime, matchesText, paginate } from '../../rules/reports';
import { FilterPill, PersonCell, ReportPagination, ReportShell, StepPill } from './ReportShell';
import styles from './Reports.module.css';

type AuditKind = 'participants' | 'config' | 'steps';

const KIND_OPTIONS: { value: AuditKind; label: string }[] = [
  { value: 'participants', label: 'Participantes' },
  { value: 'config', label: 'Configuração da avaliação' },
  { value: 'steps', label: 'Etapas' },
];

const KIND_TITLES: Record<AuditKind, string> = {
  participants: 'Auditoria de participantes',
  config: 'Auditoria da avaliação',
  steps: 'Auditoria de etapas',
};

const ALL = 'all';

const PARTICIPANT_ACTIONS: { value: string; label: string }[] = [
  { value: ALL, label: 'Todas as ações' },
  { value: 'evaluateds_inserted', label: 'Avaliados incluídos' },
  { value: 'evaluateds_removed', label: 'Avaliados removidos' },
  { value: 'evaluators_inserted', label: 'Avaliadores incluídos' },
  { value: 'evaluators_removed', label: 'Avaliadores removidos' },
  { value: 'transfer', label: 'Transferido' },
  { value: 'relation', label: 'Relação alterada' },
];

const CONFIG_ACTIONS: { value: string; label: string }[] = [
  { value: ALL, label: 'Todas as ações' },
  { value: '0', label: 'Avaliação criada' },
  { value: '1', label: 'Configurações alteradas' },
  { value: '2', label: 'Avaliação clonada' },
  { value: '3', label: 'Avaliação excluída' },
  { value: '4', label: 'Ativação/desativação' },
  { value: '12', label: 'PDIs excluídos (reinício)' },
  { value: '13', label: 'Feedbacks excluídos (reinício)' },
  { value: '16', label: 'Visibilidade de consenso' },
];

const ORIGIN_LABELS: Record<StepAuditRow['origin'], string> = { user: 'Usuário', admin: 'Admin', system: 'Sistema' };

/** Cor da tag Ação na Configuração · mesma tabela do `EvaluationChangesReport.vue`. */
function configActionColor(row: ConfigAuditRow): BadgeColor {
  if ([3, 12, 13].includes(row.type)) return 'error';
  if (row.type === 0 || (row.type === 4 && row.actionLabel === 'Avaliação ativada')) return 'success';
  if (row.type === 4) return 'gray';
  if (row.type === 9) return 'warning';
  if (row.type === 2 || row.type === 7) return 'purple';
  if (row.type === 16) return 'orange';
  return 'brand';
}

function participantActionColor(row: ParticipantsAuditRow): BadgeColor {
  if (row.kind.endsWith('removed')) return 'error';
  if (row.kind.endsWith('inserted')) return 'success';
  if (row.kind === 'transfer') return 'warning';
  return 'brand';
}

function changeColor(change: string): BadgeColor {
  const text = change.toLocaleLowerCase('pt-BR');
  if (text.includes('removido')) return 'error';
  if (text.includes('incluído')) return 'success';
  if (text.includes('transferência')) return 'warning';
  return 'brand';
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/);
  return `${parts[0]?.[0] ?? ''}${parts.length > 1 ? parts[parts.length - 1][0] : ''}`.toUpperCase();
}

function Author({ author }: { author: { name: string; email: string } }) {
  return (
    <AvatarLabelGroup size="sm" initials={initialsOf(author.name)} title={author.name} supportingText={author.email} />
  );
}

interface AuditReportProps {
  backTo: To;
  showAccessTag: boolean;
}

/**
 * Auditoria (só Admin Master) · um card no catálogo e o tipo escolhido aqui
 * dentro: Participantes (padrão), Configuração da avaliação e Etapas. Trocar de
 * tipo zera os filtros, como na produção.
 */
export function AuditReport({ backTo, showAccessTag }: AuditReportProps) {
  const [kind, setKind] = useState<AuditKind>('participants');
  return (
    <AuditKindReport key={kind} kind={kind} onKindChange={setKind} backTo={backTo} showAccessTag={showAccessTag} />
  );
}

function AuditKindReport({
  kind,
  onKindChange,
  backTo,
  showAccessTag,
}: AuditReportProps & { kind: AuditKind; onKindChange: (kind: AuditKind) => void }) {
  const [query, setQuery] = useState('');
  const [action, setAction] = useState(ALL);
  const [step, setStep] = useState(ALL);
  const [page, setPage] = useState(1);
  const [openedParticipants, setOpenedParticipants] = useState<ParticipantsAuditRow | null>(null);
  const [openedConfig, setOpenedConfig] = useState<ConfigAuditRow | null>(null);

  const resetting = (setter: (value: string) => void) => (value: string) => {
    setter(value);
    setPage(1);
  };

  const kindPill = (
    <FilterPill
      id="report-audit-kind"
      label="Auditoria"
      value={kind}
      options={KIND_OPTIONS}
      onChange={(value) => {
        const next = KIND_OPTIONS.find((option) => option.value === value);
        if (next) onKindChange(next.value);
      }}
    />
  );

  let pills;
  let body;
  let searchPlaceholder = 'Buscar por pessoa...';

  if (kind === 'steps') {
    const rows = STEP_AUDIT.filter(
      (row) =>
        matchesText(`${row.evaluator.name} ${row.evaluated.name}`, query) && (step === ALL || row.step.id === step),
    );
    const pageData = paginate(rows, page);
    const columns: TableColumn<StepAuditRow>[] = [
      { key: 'evaluator', header: 'Avaliador', render: (row) => <PersonCell person={row.evaluator} /> },
      { key: 'evaluated', header: 'Avaliado', render: (row) => <PersonCell person={row.evaluated} /> },
      { key: 'step', header: 'Etapa', render: (row) => <StepPill name={row.step.name} color={row.step.color} /> },
      {
        key: 'transition',
        header: 'Transição',
        render: (row) => `${STATUS_LABELS[row.from]} → ${STATUS_LABELS[row.to]}`,
      },
      { key: 'createdAt', header: 'Data e hora', render: (row) => formatDateTime(row.createdAt) },
      {
        key: 'origin',
        header: 'Origem',
        render: (row) => (
          <Badge size="sm" color="gray">
            {ORIGIN_LABELS[row.origin]}
          </Badge>
        ),
      },
    ];
    pills = (
      <>
        {kindPill}
        <FilterPill
          id="report-audit-step"
          label="Etapa"
          value={step}
          options={[
            { value: ALL, label: 'Todas as etapas' },
            ...REPORT_STEPS.map((item) => ({ value: item.id, label: item.name })),
          ]}
          onChange={resetting(setStep)}
        />
      </>
    );
    body = (
      <Table
        size="sm"
        columns={columns}
        data={pageData.rows}
        rowKey="id"
        empty={
          <EmptyState icon={<Icon name="clock-rewind" size={24} />} title="Nenhuma transição de etapa registrada." />
        }
        pagination={
          <ReportPagination
            total={rows.length}
            page={pageData.page}
            totalPages={pageData.totalPages}
            onPageChange={setPage}
          />
        }
      />
    );
  } else if (kind === 'participants') {
    const rows = PARTICIPANTS_AUDIT.filter(
      (row) =>
        matchesText(
          `${row.summary} ${row.people.map((item) => `${item.person} ${item.evaluator}`).join(' ')}`,
          query,
        ) &&
        (action === ALL || row.kind === action),
    );
    const pageData = paginate(rows, page);
    const filtered = query !== '' || action !== ALL;
    pills = (
      <>
        {kindPill}
        <FilterPill
          id="report-audit-action"
          label="Ações"
          value={action}
          options={PARTICIPANT_ACTIONS}
          onChange={resetting(setAction)}
        />
      </>
    );
    body = (
      <Table
        size="sm"
        columns={[
          { key: 'author', header: 'Autor da ação', render: (row) => <Author author={row.author} /> },
          {
            key: 'action',
            header: 'Ação',
            render: (row) => (
              <Badge size="sm" color={participantActionColor(row)} icon="dot">
                {row.actionLabel}
              </Badge>
            ),
          },
          { key: 'summary', header: 'Resumo', wrap: true, render: (row) => row.summary },
          { key: 'origin', header: 'Origem', render: (row) => row.origin },
          { key: 'createdAt', header: 'Data e hora', render: (row) => formatDateTime(row.createdAt) },
        ]}
        data={pageData.rows}
        rowKey="id"
        onRowClick={setOpenedParticipants}
        empty={
          <EmptyState
            icon={<Icon name="clock-rewind" size={24} />}
            title={
              filtered
                ? 'Nenhuma mudança encontrada com os filtros aplicados.'
                : 'Nenhuma mudança registrada para esta avaliação.'
            }
          />
        }
        pagination={
          <ReportPagination
            total={rows.length}
            page={pageData.page}
            totalPages={pageData.totalPages}
            onPageChange={setPage}
          />
        }
      />
    );
    searchPlaceholder = 'Buscar por pessoa afetada...';
  } else {
    const rows = CONFIG_AUDIT.filter(
      (row) => matchesText(row.author.name, query) && (action === ALL || String(row.type) === action),
    );
    const pageData = paginate(rows, page);
    const filtered = query !== '' || action !== ALL;
    pills = (
      <>
        {kindPill}
        <FilterPill
          id="report-audit-action"
          label="Ações"
          value={action}
          options={CONFIG_ACTIONS}
          onChange={resetting(setAction)}
        />
      </>
    );
    body = (
      <Table
        size="sm"
        columns={[
          { key: 'author', header: 'Autor da ação', render: (row) => <Author author={row.author} /> },
          {
            key: 'action',
            header: 'Ação',
            render: (row) => (
              <Badge size="sm" color={configActionColor(row)} icon="dot">
                {row.actionLabel}
              </Badge>
            ),
          },
          {
            key: 'changes',
            header: 'Alterações',
            render: (row) =>
              row.changes.length === 0
                ? '—'
                : row.changes.length === 1
                  ? row.changes[0].label
                  : `${row.changes.length} campos alterados`,
          },
          { key: 'origin', header: 'Origem', render: (row) => row.origin },
          { key: 'createdAt', header: 'Data e hora', render: (row) => formatDateTime(row.createdAt) },
        ]}
        data={pageData.rows}
        rowKey="id"
        onRowClick={(row) => {
          if (row.changes.length > 0) setOpenedConfig(row);
        }}
        empty={
          <EmptyState
            icon={<Icon name="clock-rewind" size={24} />}
            title={
              filtered
                ? 'Nenhuma mudança encontrada com os filtros aplicados.'
                : 'Nenhuma mudança registrada para esta avaliação.'
            }
          />
        }
        pagination={
          <ReportPagination
            total={rows.length}
            page={pageData.page}
            totalPages={pageData.totalPages}
            onPageChange={setPage}
          />
        }
      />
    );
    searchPlaceholder = 'Buscar por autor...';
  }

  return (
    <ReportShell
      backTo={backTo}
      title={KIND_TITLES[kind]}
      audience={showAccessTag ? REPORT_ACCESS.audit : undefined}
      search={{ value: query, placeholder: searchPlaceholder, onChange: resetting(setQuery) }}
      pills={pills}
    >
      {body}
      <ParticipantsDrill row={openedParticipants} onClose={() => setOpenedParticipants(null)} />
      <ConfigDrill row={openedConfig} onClose={() => setOpenedConfig(null)} />
    </ReportShell>
  );
}

function ParticipantsDrill({ row, onClose }: { row: ParticipantsAuditRow | null; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const people = (row?.people ?? []).filter((item) => matchesText(`${item.person} ${item.evaluator}`, query));
  return (
    <Sheet
      open={row !== null}
      onClose={() => {
        setQuery('');
        onClose();
      }}
      size="2xl"
      title={row?.author.name}
      description={row ? `${row.author.email} · ${row.actionLabel} · ${formatDateTime(row.createdAt)}` : undefined}
    >
      {row && (
        <div className={styles.drill}>
          <span className={styles.drillMeta}>
            <Icon name="marker-pin-01" size={16} />
            {row.origin}
          </span>
          <p className={styles.hint}>{row.summary}</p>
          <div className={styles.search}>
            <Input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar por pessoa..."
              aria-label="Buscar por pessoa..."
              iconTrailing={<Icon name="search-lg" size={20} />}
            />
          </div>
          <Table
            size="sm"
            columns={[
              { key: 'person', header: 'Pessoa', render: (item) => item.person },
              { key: 'evaluator', header: 'Avaliador', render: (item) => item.evaluator },
              {
                key: 'relation',
                header: 'Relação',
                render: (item) => (
                  <Badge size="sm" color="gray">
                    {item.relation}
                  </Badge>
                ),
              },
              {
                key: 'change',
                header: 'Mudança',
                render: (item) => (
                  <Badge size="sm" color={changeColor(item.change)}>
                    {item.change}
                  </Badge>
                ),
              },
            ]}
            data={people}
            rowKey={(item) => `${item.person}-${item.evaluator}`}
            empty={
              <EmptyState
                icon={<Icon name="search-lg" size={24} />}
                title={query ? 'Nenhuma pessoa encontrada neste evento.' : 'Sem mudanças efetivas neste evento.'}
              />
            }
          />
        </div>
      )}
    </Sheet>
  );
}

function ConfigDrill({ row, onClose }: { row: ConfigAuditRow | null; onClose: () => void }) {
  return (
    <Sheet
      open={row !== null}
      onClose={onClose}
      size="xl"
      title={row?.author.name}
      description={row ? `${row.author.email} · ${row.actionLabel} · ${formatDateTime(row.createdAt)}` : undefined}
    >
      {row && (
        <div className={styles.drill}>
          <span className={styles.drillMeta}>
            <Icon name="marker-pin-01" size={16} />
            {row.origin}
          </span>
          <Table
            size="sm"
            columns={[
              { key: 'label', header: 'Campo', render: (change) => change.label },
              { key: 'from', header: 'De', render: (change) => change.from },
              { key: 'to', header: 'Para', render: (change) => change.to },
            ]}
            data={row.changes}
            rowKey="label"
          />
        </div>
      )}
    </Sheet>
  );
}
