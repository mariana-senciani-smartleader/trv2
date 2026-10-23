import { useMemo, useState } from 'react';
import { AvatarLabelGroup, EmptyState, Icon, Input, Table, Tag } from '@smartleader/ui';
import type { TableColumn } from '@smartleader/ui';
import { Search } from 'lucide-react';
import { initialsOf, photoSrc, personById } from '../../data/people';
import { ACCESS_LABELS, RELATION_LABELS, countLabel, type Grant, type PersonAccessSummary } from '../../rules/share';
import styles from './MatrixShareModal.module.css';

interface PeopleAccessTabProps {
  summaries: PersonAccessSummary[];
}

/** Leitura inversa · escolhe uma pessoa e vê de quem ela vai ver o resultado. */
export function PeopleAccessTab({ summaries }: PeopleAccessTabProps) {
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return summaries;
    return summaries.filter((summary) => summary.person.name.toLowerCase().includes(query));
  }, [search, summaries]);

  const selected = summaries.find((summary) => summary.person.id === selectedId) ?? filtered[0];

  if (summaries.length === 0) {
    return (
      <div className={styles.tabBody}>
        <EmptyState
          icon={<Icon name="users-01" size={24} />}
          title="Nenhuma pessoa com acesso a esta matriz"
          subtitle="Defina o acesso na aba Acesso ao resultado."
        />
      </div>
    );
  }

  const peopleColumns: TableColumn<PersonAccessSummary>[] = [
    {
      key: 'person',
      header: 'Pessoa com acesso',
      wrap: true,
      dense: true,
      render: (summary) => (
        <AvatarLabelGroup
          size="sm"
          initials={initialsOf(summary.person.name)}
          src={photoSrc(summary.person.photo)}
          title={summary.person.name}
          supportingText={summary.person.jobTitle}
        />
      ),
    },
    { key: 'view', header: 'Visualiza', width: 88, align: 'right', dense: true, render: (summary) => summary.viewCount },
    {
      key: 'calibrate',
      header: 'Calibra',
      width: 72,
      align: 'right',
      dense: true,
      render: (summary) => summary.calibrateCount,
    },
  ];

  const grantColumns: TableColumn<Grant>[] = [
    {
      key: 'evaluatee',
      header: 'Resultado de',
      wrap: true,
      dense: true,
      render: (grant) => {
        const evaluatee = personById(grant.evaluateeId);
        return evaluatee ? (
          <AvatarLabelGroup
            size="sm"
            initials={initialsOf(evaluatee.name)}
            src={photoSrc(evaluatee.photo)}
            title={evaluatee.name}
            supportingText={evaluatee.jobTitle}
          />
        ) : null;
      },
    },
    {
      key: 'via',
      header: 'Vínculo',
      wrap: true,
      dense: true,
      render: (grant) => grant.via.map((role) => RELATION_LABELS[role]).join(' e '),
    },
    {
      key: 'access',
      header: 'Acesso',
      width: 120,
      dense: true,
      render: (grant) => (
        <Tag size="sm" color={grant.access === 'calibrate' ? 'brand' : 'gray'}>
          {ACCESS_LABELS[grant.access]}
        </Tag>
      ),
    },
  ];

  return (
    <div className={styles.tabBody}>
      <p className={styles.lead}>
        Resultados que cada pessoa acessa, considerando todos os papéis dela. Uma pessoa que é líder direto de alguns
        avaliados e indireto de outros aparece uma única vez.
      </p>
      <div className={styles.split}>
        <div className={styles.splitList}>
          <Input
            size="sm"
            placeholder="Buscar pessoa"
            iconLeading={<Search size={16} />}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Buscar pessoa com acesso"
          />
          <Table
            columns={peopleColumns}
            data={filtered}
            rowKey={(summary) => summary.person.id}
            size="sm"
            onRowClick={(summary) => setSelectedId(summary.person.id)}
            rowClassName={(summary) => (summary.person.id === selected?.person.id ? styles.selectedRow : undefined)}
          />
        </div>
        {selected && (
          <div className={styles.splitDetail}>
            <div className={styles.detailHeader}>
              <AvatarLabelGroup
                size="md"
                initials={initialsOf(selected.person.name)}
                src={photoSrc(selected.person.photo)}
                title={selected.person.name}
                supportingText={`${selected.person.jobTitle} · ${selected.person.department}`}
              />
              <p className={styles.detailSummary}>
                {`Visualiza o resultado de ${countLabel(selected.viewCount, 'avaliado', 'avaliados')}`}
                {selected.calibrateCount > 0 && ` e calibra ${selected.calibrateCount}`}.
              </p>
            </div>
            <Table columns={grantColumns} data={selected.grants} rowKey="evaluateeId" size="sm" />
          </div>
        )}
      </div>
    </div>
  );
}
