import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { Badge, Button, Select, Table } from '@smartleader/ui';
import type { SiaLedgerEntry } from '../data';
import { formatNumber } from '../format';
import styles from './siaLedgerPanel.module.css';

interface SiaLedgerPanelProps {
  entries: SiaLedgerEntry[];
}

const ALL = 'all';
const PAGE = 30;

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
}

function toCsv(rows: SiaLedgerEntry[]): string {
  const header = ['Data', 'Ação', 'Módulo', 'Usuário', 'Créditos', 'Origem'];
  const escape = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const lines = rows.map((r) => [
    formatDateTime(r.at), r.action, r.module, r.userName, String(r.credits), r.source === 'plan' ? 'Plano' : 'Recarga',
  ].map(escape).join(';'));
  return [header.map(escape).join(';'), ...lines].join('\n');
}

/* Histórico de ações da SIA (aba Uso) · débitos de créditos por ação, usuário e módulo. */
export default function SiaLedgerPanel({ entries }: SiaLedgerPanelProps) {
  const [moduleFilter, setModuleFilter] = useState(ALL);
  const [userFilter, setUserFilter] = useState(ALL);
  const [visible, setVisible] = useState(PAGE);

  const modules = useMemo(() => [...new Set(entries.map((e) => e.module))].sort(), [entries]);
  const users = useMemo(() => [...new Set(entries.map((e) => e.userName))].sort(), [entries]);

  const filtered = entries.filter((e) =>
    (moduleFilter === ALL || e.module === moduleFilter) && (userFilter === ALL || e.userName === userFilter));
  function handleExport() {
    /* BOM · o Excel abre o CSV em UTF-8 com acentos certos */
    const blob = new Blob([String.fromCharCode(0xfeff), toCsv(filtered)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'extrato-creditos-sia.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className={styles.panel}>
      <div>
        <h3 className={styles.title}>Histórico de ações</h3>
        <p className={styles.subtitle}>Cada ação da SIA no ciclo, com o usuário, o módulo e os créditos usados.</p>
      </div>

      <div className={styles.toolbar}>
        <Select
          id="sia-ledger-module"
          label="Módulo"
          searchable={false}
          options={[{ value: ALL, label: 'Todos os módulos' }, ...modules.map((m) => ({ value: m, label: m }))]}
          value={moduleFilter}
          onChange={(v) => { setModuleFilter(v); setVisible(PAGE); }}
        />
        <Select
          id="sia-ledger-user"
          label="Usuário"
          searchable={false}
          options={[{ value: ALL, label: 'Todos os usuários' }, ...users.map((u) => ({ value: u, label: u }))]}
          value={userFilter}
          onChange={(v) => { setUserFilter(v); setVisible(PAGE); }}
        />
        <div className={styles.toolbarEnd}>
          <Button variant="secondary" iconLeading={<Download size={16} strokeWidth={2} />} onClick={handleExport}>
            Exportar CSV
          </Button>
        </div>
      </div>

      <Table<SiaLedgerEntry>
        rowKey="id"
        data={filtered.slice(0, visible)}
        empty={<span className={styles.empty}>Nenhum lançamento para esse filtro.</span>}
        columns={[
          { key: 'at', header: 'Data', render: (r) => formatDateTime(r.at) },
          { key: 'action', header: 'Ação', wrap: true, render: (r) => r.action },
          { key: 'module', header: 'Módulo', render: (r) => r.module },
          { key: 'user', header: 'Usuário', render: (r) => r.userName },
          { key: 'credits', header: 'Créditos', align: 'right', render: (r) => <strong className={styles.credits}>{formatNumber(r.credits)}</strong> },
          {
            key: 'source',
            header: 'Origem',
            render: (r) => <Badge size="sm" color={r.source === 'plan' ? 'brand' : 'purple'}>{r.source === 'plan' ? 'Plano' : 'Recarga'}</Badge>,
          },
        ]}
      />

      {filtered.length > visible && (
        <div className={styles.more}>
          <span className={styles.moreText}>
            Mostrando {formatNumber(visible)} de {formatNumber(filtered.length)} lançamentos · o CSV traz o ciclo completo
          </span>
          <Button variant="secondary" onClick={() => setVisible((v) => v + PAGE)}>Mostrar mais</Button>
        </div>
      )}
    </div>
  );
}
