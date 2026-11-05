import { useMemo, useState } from 'react';
import { Button, Icon, Table, TableCardHeader, type TableColumn } from '@smartleader/ui';

import { useToast } from '../../../../../hooks/useToast';
import { entityScore, formatNote, formatPercent } from '../../rules/scoring';
import type { Behavior, Competence, MassEvaluation } from '../../types';
import styles from '../../styles/tracking.module.css';

/* Uma linha por competência, expansível para os comportamentos.

   A `Table` do DS não tem linha expansível (registrado em
   `.sml-ui-pending/2026-11-04-table-expandable-row.md`), então a árvore é
   achatada aqui: a lista de linhas já sai filtrada pelo estado de expansão, e
   a linha de comportamento é uma linha comum com recuo. Assim a tabela em si
   continua sendo a do DS · tamanho, divisores, respiro e dark mode vêm de lá,
   em vez de uma `<table>` crua com CSS próprio. */
type Row =
  | { kind: 'competence'; key: string; competence: Competence }
  | { kind: 'behavior'; key: string; competence: Competence; behavior: Behavior };

export function CompetenceResultsTab({ evaluation }: { evaluation: MassEvaluation }) {
  const toast = useToast();
  const [open, setOpen] = useState<string[]>([]);

  const rows = useMemo<Row[]>(
    () =>
      evaluation.competences.flatMap((competence) => {
        const head: Row = { kind: 'competence', key: competence.id, competence };
        if (!open.includes(competence.id)) return [head];
        return [
          head,
          ...competence.behaviors.map<Row>((behavior) => ({
            kind: 'behavior',
            key: `${competence.id}:${behavior.id}`,
            competence,
            behavior,
          })),
        ];
      }),
    [evaluation.competences, open],
  );

  /* O score de uma linha: da competência, ou do comportamento dentro dela. */
  const scoreOf = (row: Row) =>
    row.kind === 'competence'
      ? entityScore(evaluation, row.competence)
      : entityScore(evaluation, row.competence, row.behavior.id);

  const columns: TableColumn<Row>[] = [
    {
      key: 'expand',
      header: <span className={styles.srOnly}>Expandir</span>,
      width: 56,
      dense: true,
      render: (row) => {
        if (row.kind !== 'competence' || row.competence.behaviors.length === 0) return null;
        const expanded = open.includes(row.competence.id);
        return (
          <Button
            size="sm"
            variant="tertiary"
            iconOnly
            aria-label={expanded ? `Recolher ${row.competence.name}` : `Expandir ${row.competence.name}`}
            aria-expanded={expanded}
            onClick={() =>
              setOpen((list) =>
                expanded ? list.filter((id) => id !== row.competence.id) : [...list, row.competence.id],
              )
            }
          >
            <Icon name={expanded ? 'chevron-down' : 'chevron-right'} size={16} />
          </Button>
        );
      },
    },
    {
      key: 'name',
      header: 'Competência',
      wrap: true,
      render: (row) =>
        row.kind === 'competence' ? (
          <span className={styles.cellStrong}>{row.competence.name}</span>
        ) : (
          <div className={`${styles.cellStack} ${styles.behaviorIndent}`}>
            <span>{row.behavior.name}</span>
            <span className={styles.cellHint}>{row.behavior.description}</span>
          </div>
        ),
    },
    { key: 'average', header: 'Média', width: 120, align: 'right', render: (row) => formatNote(scoreOf(row)?.average) },
    { key: 'final', header: 'Nota final', width: 120, align: 'right', render: (row) => formatNote(scoreOf(row)?.final) },
    { key: 'percentage', header: 'Percentual', width: 140, align: 'right', render: (row) => formatPercent(scoreOf(row)?.percentage) },
    { key: 'scale', header: 'Escala', width: 160, render: (row) => scoreOf(row)?.scale?.name ?? '--' },
  ];

  /* O Exportar vai no `header` da `Table` (slot do DS), e não numa barra de
     filtros própria: esta aba não tem filtro nenhum, então a barra virava um
     card vazio com um botão solto em cima do card da tabela. */
  return (
    <div className={styles.tab}>
      <Table
        columns={columns}
        data={rows}
        rowKey={(row) => row.key}
        size="sm"
        header={
          <TableCardHeader
            title="Competências"
            badge={String(evaluation.competences.length)}
            actions={
              <Button
                size="sm"
                variant="secondary"
                iconLeading={<Icon name="download-01" size={16} />}
                onClick={() => toast.show({ message: 'Seu arquivo está sendo gerado! Você será notificado quando estiver pronto para download.' })}
              >
                Exportar
              </Button>
            }
          />
        }
      />
    </div>
  );
}
