import { useMemo, useState } from 'react';
import {
  Button,
  ContentContainer,
  DropdownMenu,
  Icon,
  Input,
  ModuleHeader,
  Notification,
  Table,
  TableCardHeader,
} from '@smartleader/ui';
import type { TableColumn } from '@smartleader/ui';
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

/** Tempo do toast de compartilhamento salvo na tela. */
const TOAST_DURATION = 5000;
/** Duração da saída do toast · igual à animação `toastOut` do CSS. */
const TOAST_EXIT = 200;

interface SavedToast {
  id: number;
  name: string;
  /** Saindo · fica no DOM até a animação de saída terminar. */
  closing: boolean;
}

let toastSeq = 0;

/** Potencial > Matrizes · lista da produção, com o compartilhamento novo no menu de ações. */
export function MatrixListView() {
  const [search, setSearch] = useState('');
  const [shares, setShares] = useState<Record<string, MatrixShareState>>({});
  const [sharingId, setSharingId] = useState<string | null>(null);
  const [toast, setToast] = useState<SavedToast | null>(null);

  /* Só mexe no toast que pediu · um salvar novo no meio da saída não é apagado. */
  const closeToast = (id: number) => {
    setToast((current) => (current?.id === id ? { ...current, closing: true } : current));
    window.setTimeout(() => setToast((current) => (current?.id === id ? null : current)), TOAST_EXIT);
  };

  const showToast = (name: string) => {
    toastSeq += 1;
    const id = toastSeq;
    setToast({ id, name, closing: false });
    window.setTimeout(() => closeToast(id), TOAST_DURATION);
  };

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
            { id: 'edit', label: 'Editar', icon: <Icon name="edit-02" size={16} /> },
            {
              id: 'share',
              label: 'Compartilhar',
              icon: <Icon name="share-07" size={16} />,
              onSelect: () => {
                setToast(null);
                setSharingId(matrix.id);
              },
            },
            { id: 'copy', label: 'Copiar', icon: <Icon name="copy-01" size={16} /> },
            { type: 'separator' },
            { id: 'remove', label: 'Remover', icon: <Icon name="trash-01" size={16} />, destructive: true },
          ]}
        />
      ),
    },
  ];

  return (
    <>
      <ModuleHeader title="Matrizes" subtitle="Crie e gerencie matrizes personalizadas para sua equipe." />
      <div className={styles.body}>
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
                        iconLeading={<Icon name="search-md" size={16} />}
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        aria-label="Buscar matriz"
                      />
                    </div>
                    <Button size="sm" iconLeading={<Icon name="plus" size={16} />}>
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
            showToast(sharing.name);
          }}
        />
      )}

      {toast && (
        /* `key` por toast · um salvar novo repete a entrada. */
        <div
          key={toast.id}
          className={toast.closing ? `${styles.toast} ${styles.toastClosing}` : styles.toast}
          role="status"
        >
          <Notification
            type="icon"
            color="success"
            icon={<Icon name="check-circle" size={20} />}
            title={`Compartilhamento de ${toast.name} salvo`}
            onClose={() => closeToast(toast.id)}
            closeLabel="Fechar aviso"
          />
        </div>
      )}
    </>
  );
}
