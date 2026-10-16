import { useMemo, useState } from 'react';
import { Alert, Button, ContentContainer, DropdownMenu, Input, ModuleHeader, Table, TableCardHeader } from '@smartleader/ui';
import type { TableColumn } from '@smartleader/ui';
import { Copy, Pencil, Plus, Search, Share2, Trash2 } from 'lucide-react';
import { MATRICES, initialAdminShare, initialExceptions, initialRule, type MatrixSummary } from '../data/matrices';
import { MatrixShareModal, type MatrixShareState } from '../components/MatrixShareModal/MatrixShareModal';
import styles from './MatrixListView.module.css';

const DATE_FORMAT = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });

function formatDate(iso: string): string {
  return DATE_FORMAT.format(new Date(`${iso}T12:00:00`));
}

function MatrixFormat({ rows, cols }: { rows: number; cols: number }) {
  return (
    <span
      className={styles.format}
      style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
      aria-label={`Matriz ${rows} por ${cols}`}
      role="img"
    >
      {Array.from({ length: rows * cols }, (_, index) => (
        <span key={index} className={styles.formatCell} />
      ))}
    </span>
  );
}

function defaultShare(): MatrixShareState {
  return { rule: initialRule(), exceptions: initialExceptions(), admins: initialAdminShare(), skipWithoutResult: false };
}

/** Potencial > Matrizes · lista da produção, com o compartilhamento novo no menu de ações. */
export function MatrixListView() {
  const [search, setSearch] = useState('');
  const [shares, setShares] = useState<Record<string, MatrixShareState>>({});
  const [sharingId, setSharingId] = useState<string | null>(null);
  const [savedName, setSavedName] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return query ? MATRICES.filter((matrix) => matrix.name.toLowerCase().includes(query)) : MATRICES;
  }, [search]);

  const sharing = MATRICES.find((matrix) => matrix.id === sharingId);

  const columns: TableColumn<MatrixSummary>[] = [
    { key: 'name', header: 'Título', wrap: true, render: (matrix) => <span className={styles.name}>{matrix.name}</span> },
    { key: 'createdBy', header: 'Criado por', render: (matrix) => matrix.createdBy },
    { key: 'createdAt', header: 'Data', render: (matrix) => formatDate(matrix.createdAt) },
    { key: 'updatedAt', header: 'Última modificação', render: (matrix) => formatDate(matrix.updatedAt) },
    {
      key: 'format',
      header: 'Formato',
      align: 'center',
      render: (matrix) => <MatrixFormat rows={matrix.rows} cols={matrix.cols} />,
    },
    {
      key: 'actions',
      header: 'Ações',
      align: 'right',
      width: 88,
      render: (matrix) => (
        <DropdownMenu
          triggerLabel={`Ações da matriz ${matrix.name}`}
          items={[
            { id: 'edit', label: 'Editar', icon: <Pencil size={16} /> },
            {
              id: 'share',
              label: 'Compartilhar',
              icon: <Share2 size={16} />,
              onSelect: () => {
                setSavedName(null);
                setSharingId(matrix.id);
              },
            },
            { id: 'copy', label: 'Copiar', icon: <Copy size={16} /> },
            { type: 'separator' },
            { id: 'remove', label: 'Remover', icon: <Trash2 size={16} />, destructive: true },
          ]}
        />
      ),
    },
  ];

  return (
    <>
      <ModuleHeader title="Matrizes" subtitle="Crie e gerencie matrizes personalizadas para sua equipe." />
      <div className={styles.body}>
        {savedName && (
          <Alert
            color="success"
            title={`Compartilhamento de ${savedName} salvo`}
            onClose={() => setSavedName(null)}
            closeLabel="Fechar aviso"
          />
        )}
        <ContentContainer>
          <Table
            columns={columns}
            data={filtered}
            rowKey="id"
            size="sm"
            header={
              <TableCardHeader
                title="Matrizes"
                badge={`${MATRICES.length} matrizes`}
                actions={
                  <div className={styles.headerActions}>
                    <div className={styles.search}>
                      <Input
                        size="sm"
                        placeholder="Buscar pelo nome da matriz"
                        iconLeading={<Search size={16} />}
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        aria-label="Buscar matriz"
                      />
                    </div>
                    <Button size="sm" iconLeading={<Plus size={16} />}>
                      Criar matriz
                    </Button>
                  </div>
                }
              />
            }
          />
        </ContentContainer>
      </div>

      {sharing && (
        <MatrixShareModal
          matrix={sharing}
          saved={shares[sharing.id] ?? defaultShare()}
          onClose={() => setSharingId(null)}
          onSave={(next) => {
            setShares((current) => ({ ...current, [sharing.id]: next }));
            setSharingId(null);
            setSavedName(sharing.name);
          }}
        />
      )}
    </>
  );
}
