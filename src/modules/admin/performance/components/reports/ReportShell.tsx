import type { ReactNode } from 'react';
import { Link, type To } from 'react-router';
import { AvatarLabelGroup, Badge, Button, Icon, Input, Pagination, Select, type BadgeColor } from '@smartleader/ui';
import { useToast } from '../../../../../hooks/useToast';
import type { EvaluationStatus, ReportPerson } from '../../data/reports';
import { AUDIENCE_LABELS, STATUS_LABELS, resultsLabel, type ReportAudience } from '../../rules/reports';
import styles from './Reports.module.css';

const AUDIENCE_COLORS: Record<ReportAudience, BadgeColor> = {
  master: 'purple',
  common: 'brand',
  leader: 'gray',
};

/** "Quem acessa:" com uma tag por perfil · só o Admin Master vê (`showsAccessTag`). */
export function AccessTag({ audience }: { audience: readonly ReportAudience[] }) {
  return (
    <div className={styles.audience}>
      <span className={styles.audienceLabel}>
        <Icon name="shield-tick" size={14} />
        Quem acessa:
      </span>
      {audience.map((item) => (
        <Badge key={item} size="sm" color={AUDIENCE_COLORS[item]}>
          {AUDIENCE_LABELS[item]}
        </Badge>
      ))}
    </div>
  );
}

const STATUS_COLORS: Record<EvaluationStatus, BadgeColor> = {
  not_started: 'gray',
  in_progress: 'brand',
  finished: 'success',
};

export function StatusTag({ status }: { status: EvaluationStatus }) {
  return (
    <Badge size="sm" color={STATUS_COLORS[status]} icon="dot">
      {STATUS_LABELS[status]}
    </Badge>
  );
}

export function StepPill({ name, color }: { name: string; color: string }) {
  return (
    <span className={styles.stepPill}>
      <span className={styles.stepDot} style={{ background: color }} aria-hidden="true" />
      {name}
    </span>
  );
}

export function ScaleTag({ label }: { label: string | null }) {
  return label ? (
    <Badge size="sm" color="gray">
      {label}
    </Badge>
  ) : (
    <span className={styles.muted}>—</span>
  );
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/);
  return `${parts[0]?.[0] ?? ''}${parts.length > 1 ? parts[parts.length - 1][0] : ''}`.toUpperCase();
}

/** Avatar + nome + linha de apoio (cargo · área), como a coluna `person` do ng-app. */
export function PersonCell({ person, sub }: { person: ReportPerson; sub?: string }) {
  return (
    <AvatarLabelGroup
      size="sm"
      initials={initialsOf(person.name)}
      title={person.name}
      supportingText={sub ?? `${person.jobRole} · ${person.area}`}
    />
  );
}

/** Barra de percentual com o valor ao lado · Progresso, Percentual e % do ciclo. */
export function PercentBar({ value, marker }: { value: number | null; marker?: number }) {
  if (value === null) return <span className={styles.muted}>—</span>;
  const width = Math.max(0, Math.min(100, value));
  return (
    <span className={styles.percentBar}>
      <span className={styles.barTrack}>
        <span className={styles.barFill} style={{ width: `${width}%` }} />
        {marker !== undefined && (
          <span
            className={styles.barMarker}
            style={{ left: `${Math.max(0, Math.min(100, marker))}%` }}
            title={`Média do ciclo: ${marker.toFixed(1).replace('.', ',')}%`}
          />
        )}
      </span>
      <span className={styles.barValue}>{`${value.toFixed(2).replace('.', ',')}%`}</span>
    </span>
  );
}

export interface PillOption {
  value: string;
  label: string;
}

/** Pílula de filtro padrão dos relatórios · "Rótulo: valor" com menu de opção única. */
export function FilterPill({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  options: readonly PillOption[];
  onChange: (value: string) => void;
}) {
  const current = options.find((option) => option.value === value)?.label ?? '';
  return (
    <div className={styles.pill}>
      <Select
        id={id}
        size="sm"
        ariaLabel={label}
        searchable={false}
        options={options.map((option) => ({ value: option.value, label: option.label }))}
        value={value}
        triggerText={`${label}: ${current}`}
        onChange={onChange}
      />
    </div>
  );
}

const EXPORT_TOAST = 'Seu arquivo está sendo gerado! Você será notificado quando estiver pronto para download.';

/** Exportar · sempre Excel e assíncrono (na produção vai para a Central de Downloads). */
export function ExportButton() {
  const toast = useToast();
  return (
    <Button
      variant="secondary"
      size="sm"
      iconLeading={<Icon name="download-01" size={16} />}
      onClick={() => toast.show({ message: EXPORT_TOAST })}
    >
      Exportar
    </Button>
  );
}

interface ReportShellProps {
  backTo: To;
  title: string;
  subtitle?: string;
  audience?: readonly ReportAudience[];
  search?: { value: string; placeholder: string; onChange: (value: string) => void };
  /** Antes do Exportar (ex.: Visualização). */
  actions?: ReactNode;
  pills?: ReactNode;
  children: ReactNode;
}

/**
 * Casca de um relatório aberto · voltar "Relatórios", título, tag de acesso,
 * busca à esquerda e Exportar à direita, pílulas de filtro e a tabela.
 */
export function ReportShell({ backTo, title, subtitle, audience, search, actions, pills, children }: ReportShellProps) {
  return (
    <section className={styles.report} aria-labelledby="report-title">
      <Link to={backTo} className={styles.back}>
        <Icon name="arrow-left" size={16} />
        Relatórios
      </Link>
      <header className={styles.reportHeading}>
        <h2 id="report-title" className={styles.title}>
          {title}
        </h2>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        {audience && <AccessTag audience={audience} />}
      </header>
      <div className={styles.toolbar}>
        {search && (
          <div className={styles.search}>
            <Input
              type="search"
              value={search.value}
              onChange={(event) => search.onChange(event.target.value)}
              placeholder={search.placeholder}
              aria-label={search.placeholder}
              iconTrailing={<Icon name="search-lg" size={20} />}
            />
          </div>
        )}
        <div className={styles.toolbarActions}>
          {actions}
          <ExportButton />
        </div>
      </div>
      {pills && <div className={styles.pills}>{pills}</div>}
      {children}
    </section>
  );
}

/** Rodapé "1-10 de N" + paginação · só aparece com mais de uma página. */
export function ReportPagination({
  total,
  page,
  totalPages,
  onPageChange,
}: {
  total: number;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) {
  if (totalPages <= 1) return undefined;
  return (
    <Pagination
      variant="aligned-right"
      page={page}
      totalPages={totalPages}
      onPageChange={onPageChange}
      resultsLabel={resultsLabel(total, page)}
    />
  );
}
