import { useMemo, useState, type FormEvent } from 'react';
import {
  Button,
  EmptyState,
  Icon,
  Input,
  Pagination,
  SectionLabel,
  Select,
  Table,
  TableCardHeader,
  Toggle,
  type TableColumn,
} from '@smartleader/ui';
import { useToast } from '../../../../collaborator/pdi/hooks/useToast';
import { DeleteFieldModal } from '../components/DeleteFieldModal';
import { RenameFieldPopover } from '../components/RenameFieldPopover';
import { FIELD_TYPES, NEW_FIELD_CONFIG, NEW_FIELD_FLAGS, SEED_FIELDS } from '../data/seed';
import {
  PAGE_SIZE,
  filterFields,
  isDuplicateName,
  isFieldTypeId,
  rangeLabel,
  setFlag,
  sortFields,
  validateNewField,
} from '../rules/customFields';
import type { CustomField, CustomFieldFlag, FieldTypeId, SortDirection } from '../types';
import { FlagHeader } from '../components/FlagHeader';
import { FLAG_COLUMNS } from '../data/flags';
import styles from './CurrentCustomFields.module.css';

const TYPE_OPTIONS = FIELD_TYPES.map((type) => ({ value: type.id, label: type.label }));

function CustomFieldsContent() {
  const toast = useToast();
  const [fields, setFields] = useState<CustomField[]>(SEED_FIELDS);
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState<FieldTypeId | null>(null);
  const [query, setQuery] = useState('');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [page, setPage] = useState(1);
  const [pendingDelete, setPendingDelete] = useState<CustomField | null>(null);

  const visible = useMemo(
    () => sortFields(filterFields(fields, query), sortDirection),
    [fields, query, sortDirection],
  );
  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const firstIndex = (currentPage - 1) * PAGE_SIZE;
  const pageRows = visible.slice(firstIndex, firstIndex + PAGE_SIZE);

  const saved = () => toast.show({ message: 'Alteração salva.' });

  const createField = (event: FormEvent) => {
    event.preventDefault();
    const error = validateNewField(fields, newName, newType);
    if (error === 'missing' || newType === null) {
      toast.show({ message: 'Preencha o nome e o tipo do campo para salvar.', variant: 'error' });
      return;
    }
    if (error === 'duplicate') {
      toast.show({ message: 'Já existe um campo com este nome. Use outro nome.', variant: 'error' });
      return;
    }
    const field: CustomField = { id: `cf-${Date.now()}`, name: newName.trim(), type: newType, answeredCount: 0, ...NEW_FIELD_CONFIG, ...NEW_FIELD_FLAGS };
    setFields((current) => [...current, field]);
    setNewName('');
    setNewType(null);
    toast.show({ message: 'Campo criado.' });
  };

  const renameField = (field: CustomField, draft: string): boolean => {
    const name = draft.trim();
    if (name === '') {
      toast.show({ message: 'Informe o nome do campo.', variant: 'error' });
      return false;
    }
    if (name === field.name) return true;
    if (isDuplicateName(fields, name, field.id)) {
      toast.show({ message: 'Já existe um campo com este nome. Use outro nome.', variant: 'error' });
      return false;
    }
    setFields((current) => current.map((item) => (item.id === field.id ? { ...item, name } : item)));
    saved();
    return true;
  };

  const changeType = (field: CustomField, value: string) => {
    if (!isFieldTypeId(value) || value === field.type) return;
    setFields((current) => current.map((item) => (item.id === field.id ? { ...item, type: value } : item)));
    saved();
  };

  const changeFlag = (field: CustomField, flag: CustomFieldFlag, value: boolean) => {
    setFields((current) => setFlag(current, field.id, flag, value));
    saved();
  };

  const deleteField = (field: CustomField) => {
    setFields((current) => current.filter((item) => item.id !== field.id));
    setPendingDelete(null);
    toast.show({ message: 'Campo excluído.' });
  };

  const changeQuery = (value: string) => {
    setQuery(value);
    setPage(1);
  };

  const columns: TableColumn<CustomField>[] = [
    {
      key: 'name',
      header: 'Nome do campo',
      sortable: true,
      wrap: true,
      render: (row) => (
        <RenameFieldPopover fieldId={row.id} name={row.name} onRename={(draft) => renameField(row, draft)} />
      ),
    },
    {
      key: 'type',
      header: 'Tipo de campo',
      dense: true,
      render: (row) => (
        <div className={styles.typeCell}>
          <Select
            id={`custom-field-type-${row.id}`}
            ariaLabel={`Tipo do campo ${row.name}`}
            size="sm"
            searchable={false}
            options={TYPE_OPTIONS}
            value={row.type}
            onChange={(value) => changeType(row, value)}
          />
        </div>
      ),
    },
    ...FLAG_COLUMNS.map<TableColumn<CustomField>>(({ flag, header, help }) => ({
      key: flag,
      header: <FlagHeader header={header} help={help} />,
      align: 'center',
      dense: true,
      /* Cabeçalho em duas linhas · numa só, as cinco chaves empurravam o Remover
         pra fora do card a 1440px. */
      wrap: true,
      render: (row) => (
        <Toggle
          size="sm"
          checked={row[flag]}
          onChange={(checked) => changeFlag(row, flag, checked)}
          aria-label={`${header} · ${row.name}`}
        />
      ),
    })),
    {
      key: 'remove',
      header: 'Remover',
      align: 'center',
      dense: true,
      render: (row) => (
        <Button
          variant="tertiary"
          size="sm"
          iconOnly
          aria-label={`Excluir o campo ${row.name}`}
          onClick={() => setPendingDelete(row)}
        >
          <Icon name="trash-01" size={16} />
        </Button>
      ),
    },
  ];

  return (
    <>
      <div className={styles.body}>
        <Table<CustomField>
          header={
            <>
              <TableCardHeader title="Campos do perfil" badge={`${fields.length} ${fields.length === 1 ? 'campo' : 'campos'}`} />
              {/* Criação de campo logo abaixo do título do card, acima da busca · rotulada
                  como seção própria pra não ler como filtro da lista. */}
              <form className={styles.createBar} onSubmit={createField} aria-labelledby="custom-field-new-title">
                <SectionLabel
                  id="custom-field-new-title"
                  size="sm"
                  title="Novo campo"
                  supportingText="Defina o nome e o tipo. O campo entra no perfil de todos os colaboradores, e as permissões podem ser configuradas abaixo."
                />
                <div className={styles.createFields}>
                  <div className={styles.nameInput}>
                    <Input
                      id="custom-field-new-name"
                      aria-label="Nome do novo campo"
                      placeholder="Digite o nome do campo"
                      value={newName}
                      onChange={(event) => setNewName(event.target.value)}
                      maxLength={255}
                    />
                  </div>
                  <div className={styles.typeSelect}>
                    <Select
                      id="custom-field-new-type"
                      ariaLabel="Tipo do novo campo"
                      placeholder="Selecione o tipo de campo"
                      searchable={false}
                      options={TYPE_OPTIONS}
                      value={newType ?? ''}
                      onChange={(value) => setNewType(isFieldTypeId(value) ? value : null)}
                    />
                  </div>
                  <Button type="submit" iconLeading={<Icon name="plus" size={20} />}>
                    Criar campo
                  </Button>
                </div>
              </form>
              <div className={styles.toolbar}>
                <div className={styles.search}>
                  <Input
                    id="custom-field-search"
                    aria-label="Buscar campo"
                    placeholder="Buscar campo"
                    size="sm"
                    value={query}
                    onChange={(event) => changeQuery(event.target.value)}
                    iconLeading={<Icon name="search-md" size={16} />}
                  />
                </div>
              </div>
            </>
          }
          columns={columns}
          data={pageRows}
          rowKey="id"
          size="sm"
          sortKey="name"
          sortDirection={sortDirection}
          onSortChange={({ direction }) => {
            /* Terceiro clique limpa no DS · aqui volta pro padrão do backend, A a Z. */
            setSortDirection(direction ?? 'asc');
            setPage(1);
          }}
          pagination={
            visible.length > 0 ? (
              <Pagination
                page={currentPage}
                totalPages={totalPages}
                onPageChange={setPage}
                variant="aligned-right"
                resultsLabel={rangeLabel(firstIndex + 1, firstIndex + pageRows.length, visible.length)}
              />
            ) : undefined
          }
          empty={
            query.trim() !== '' ? (
              <EmptyState
                icon={<Icon name="file-search-02" size={24} />}
                title="Nenhum campo encontrado"
                subtitle="Nenhum campo tem esse termo no nome. Ajuste a busca ou limpe para ver todos."
                action={{ label: 'Limpar busca', onClick: () => changeQuery('') }}
              />
            ) : (
              <EmptyState
                icon={<Icon name="list" size={24} />}
                title="Nenhum campo personalizado"
                subtitle="Crie um campo acima para incluir informações extras no perfil dos colaboradores."
              />
            )
          }
        />
      </div>

      <DeleteFieldModal field={pendingDelete} onCancel={() => setPendingDelete(null)} onConfirm={deleteField} />
    </>
  );
}

/**
 * Apresentação Atual · réplica do `components/setup/views/CustomField.vue` do
 * ng-app (baseline do A/B), com os 7 tipos da produção. Os campos vivem em
 * estado local: recarregar a página volta ao seed.
 */
export default CustomFieldsContent;
