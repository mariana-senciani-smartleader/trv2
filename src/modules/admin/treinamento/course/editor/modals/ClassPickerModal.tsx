import { useMemo, useState } from 'react';
import { Button, Icon, Input, Modal, Table, type TableColumn } from '@smartleader/ui';
import type { DemoClass } from '../../../universidade/lib/studio/university-operations';
import { getClasses } from '../../data/options';
import styles from './modals.module.css';

export interface ClassPickerModalProps {
  selectedIds: string[];
  onClose: () => void;
  onSave: (classIds: string[]) => void;
}

const normalize = (value: string) => value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const COLUMNS: TableColumn<DemoClass>[] = [
  { key: 'name', header: 'Nome', render: (row) => row.name },
  { key: 'people', header: 'Inscritos', align: 'right', render: (row) => row.people.length },
  { key: 'created', header: 'Criado em', render: (row) => new Date(row.created).toLocaleDateString('pt-BR') },
];

/** "Selecione Turmas" · a mesma base de turmas da aba Turmas da Universidade. */
export function ClassPickerModal({ selectedIds, onClose, onSave }: ClassPickerModalProps) {
  const classes = useMemo(() => getClasses(), []);
  const [query, setQuery] = useState('');
  const [draft, setDraft] = useState<string[]>(selectedIds);
  const visible = classes.filter((item) => normalize(item.name).includes(normalize(query)));

  return (
    <Modal
      open
      onClose={onClose}
      title="Selecione turmas"
      subtitle="Só quem está nas turmas escolhidas acessa o curso."
      size="lg"
      featuredIcon={<Icon name="users-01" size={24} />}
      headerType="horizontalLeftAligned"
      divider
      /* A lista de turmas cresce · header, busca e ações ficam fixos. */
      maxHeight="viewport"
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              onSave(draft);
              onClose();
            }}
          >
            Adicionar ({draft.length})
          </Button>
        </>
      }
    >
      <div className={styles.stack}>
        <Input
          id="class-search"
          aria-label="Pesquisar turma"
          placeholder="Pesquisar turma"
          iconLeading={<Icon name="search-lg" size={16} />}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <Table<DemoClass>
          columns={COLUMNS}
          data={visible}
          rowKey="id"
          selectable
          selectedRowIds={draft}
          onSelectionChange={(ids: string[]) => {
            const visibleIds = new Set(visible.map((item) => item.id));
            setDraft((current) => [...current.filter((id) => !visibleIds.has(id)), ...ids.filter((id) => visibleIds.has(id))]);
          }}
        />
      </div>
    </Modal>
  );
}
