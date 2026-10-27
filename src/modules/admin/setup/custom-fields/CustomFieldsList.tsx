import { useMemo, useState, type ReactNode } from 'react';
import {
  Badge,
  Button,
  EmptyState,
  Icon,
  Input,
  Pagination,
  Select,
  Table,
  TableCardHeader,
  Toggle,
  type TableColumn,
} from '@smartleader/ui';
import { useToast } from '../../../collaborator/pdi/hooks/useToast';
import { DeleteFieldModal } from './components/DeleteFieldModal';
import { FlagHeader } from './components/FlagHeader';
import { TypeChangeModal, type PendingTypeChange } from './components/TypeChangeModal';
import { accessFlags, accessLevel, isAccessLevel, type AccessLevel, type AccessRole } from '../../../shared/custom-fields/access';
import { ACCESS_LEVEL_OPTIONS, ACCESS_ROLES, FILTER_COLUMN } from './data/flags';
import { NEW_FIELD_FLAGS } from '../../../shared/custom-fields/seed';
import { setCustomFields, useCustomFields } from '../../../shared/custom-fields/store';
import {
  PAGE_SIZE,
  fieldTypeLabel,
  filterFields,
  optionsSummary,
  rangeLabel,
  setFlag,
  sortFields,
  typeChangeLosesAnswers,
  type FieldDraft,
} from './rules/customFields';
import type { CustomField, CustomFieldFlag, SortDirection } from '../../../shared/custom-fields/types';
import { FieldEditorModal } from './components/FieldEditorModal';
import styles from './CustomFieldsList.module.css';

/** Controles dentro da linha · o clique neles não abre nem fecha a linha. */
function StopRowClick({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={className} onClick={(event) => event.stopPropagation()}>
      {children}
    </span>
  );
}

const EMPTY_DRAFT: FieldDraft = {
  name: '',
  type: null,
  description: '',
  required: false,
  options: [],
  multiple: false,
  flags: NEW_FIELD_FLAGS,
};

function draftFrom(field: CustomField): FieldDraft {
  return {
    name: field.name,
    type: field.type,
    description: field.description,
    required: field.required,
    options: field.options,
    multiple: field.multiple,
    flags: {
      blockedLeader: field.blockedLeader,
      blockedCollaborator: field.blockedCollaborator,
      visibleLeader: field.visibleLeader,
      visibleCollaborator: field.visibleCollaborator,
      availableInFilter: field.availableInFilter,
    },
  };
}

/** Aplica o rascunho no campo · a lista só guarda opções quando o tipo é lista. */
function applyDraft(field: CustomField, draft: FieldDraft, clearAnswers: boolean): CustomField {
  const isList = draft.type === 'options';
  return {
    ...field,
    ...draft.flags,
    name: draft.name,
    type: draft.type ?? field.type,
    description: draft.description,
    required: draft.required,
    options: isList ? draft.options : [],
    multiple: isList && draft.multiple,
    answeredCount: clearAnswers ? 0 : field.answeredCount,
  };
}

interface EditorState {
  key: number;
  field: CustomField | null;
}

/**
 * Lista de campos · cada linha mostra nome e tipo e expande descrição e resumo
 * da lista. O lápis e "Criar campo" abrem o editor em modal (nome, descrição de
 * ajuda, tipo, opções, obrigatoriedade, acesso por perfil e prévia). Acesso e
 * filtro também mudam direto na tabela.
 */
export default function CustomFieldsList() {
  const toast = useToast();
  /* Estado compartilhado com o onboarding · o que muda aqui aparece lá. */
  const fields = useCustomFields();
  const setFields = setCustomFields;
  const [query, setQuery] = useState('');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [page, setPage] = useState(1);
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [pendingDelete, setPendingDelete] = useState<CustomField | null>(null);
  /* Linhas abertas · cada linha mostra só nome e tipo até ser expandida. */
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
  const [pendingType, setPendingType] = useState<(PendingTypeChange & { draft: FieldDraft }) | null>(null);

  const visible = useMemo(() => sortFields(filterFields(fields, query), sortDirection), [fields, query, sortDirection]);
  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const firstIndex = (currentPage - 1) * PAGE_SIZE;
  const pageRows = visible.slice(firstIndex, firstIndex + PAGE_SIZE);

  /* `key` positivo = editor aberto; ao fechar ele vira negativo, o modal
     continua montado (anima a saída) e a próxima abertura usa o seguinte, o que
     remonta o rascunho do zero. */
  const openEditor = (field: CustomField | null) =>
    setEditor((current) => ({ key: Math.abs(current?.key ?? 0) + 1, field }));
  const closeEditor = () => {
    setPendingType(null);
    setEditor((current) => (current ? { ...current, key: -Math.abs(current.key) } : null));
  };
  const editorOpen = editor !== null && editor.key > 0;

  const commit = (field: CustomField | null, draft: FieldDraft, clearAnswers: boolean) => {
    if (field) {
      setFields((current) => current.map((item) => (item.id === field.id ? applyDraft(item, draft, clearAnswers) : item)));
      toast.show({ message: clearAnswers ? 'Campo salvo. As respostas anteriores foram apagadas.' : 'Campo salvo.' });
    } else {
      const created: CustomField = applyDraft(
        { id: `cf-${Date.now()}`, answeredCount: 0, ...EMPTY_DRAFT.flags, name: '', type: 'input_single_line', description: '', required: false, options: [], multiple: false },
        draft,
        false,
      );
      setFields((current) => [...current, created]);
      toast.show({ message: 'Campo criado.' });
    }
    closeEditor();
  };

  const save = (draft: FieldDraft) => {
    const field = editor?.field ?? null;
    if (field && draft.type && typeChangeLosesAnswers(field, draft.type)) {
      setPendingType({ field, nextType: draft.type, draft });
      return;
    }
    commit(field, draft, false);
  };

  const changeFlag = (field: CustomField, flag: CustomFieldFlag, value: boolean) => {
    setFields((current) => setFlag(current, field.id, flag, value));
    toast.show({ message: 'Alteração salva.' });
  };

  const changeAccess = (field: CustomField, role: AccessRole, level: AccessLevel) => {
    if (accessLevel(field, role) === level) return;
    setFields((current) => current.map((item) => (item.id === field.id ? { ...item, ...accessFlags(role, level) } : item)));
    toast.show({ message: 'Alteração salva.' });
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

  const isExpanded = (row: CustomField) => expanded.has(row.id);
  const toggleRow = (row: CustomField) =>
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(row.id)) next.delete(row.id);
      else next.add(row.id);
      return next;
    });

  const columns: TableColumn<CustomField>[] = [
    {
      key: 'expand',
      header: <span className={styles.visuallyHidden}>Detalhes</span>,
      width: 48,
      dense: true,
      render: (row) => (
        /* O clique na linha inteira já expande · o botão existe para teclado e
           leitor de tela, e não repassa o clique pra linha (senão alternaria duas vezes). */
        <StopRowClick>
          <Button
            variant="tertiary"
            size="sm"
            iconOnly
            aria-expanded={isExpanded(row)}
            aria-label={`${isExpanded(row) ? 'Ocultar' : 'Mostrar'} detalhes de ${row.name}`}
            onClick={() => toggleRow(row)}
          >
            <Icon name={isExpanded(row) ? 'chevron-down' : 'chevron-right'} size={16} />
          </Button>
        </StopRowClick>
      ),
    },
    {
      key: 'name',
      header: 'Nome do campo',
      sortable: true,
      wrap: true,
      render: (row) => (
        <span className={styles.nameCell}>
          <span className={styles.nameLine}>
            <span className={styles.name}>{row.name}</span>
            {row.required && (
              <Badge color="gray" type="badge-color" size="sm">
                Obrigatório
              </Badge>
            )}
          </span>
          {isExpanded(row) && (
            <span className={styles.secondary}>{row.description || 'Sem descrição de ajuda.'}</span>
          )}
        </span>
      ),
    },
    {
      key: 'type',
      header: 'Tipo de campo',
      dense: true,
      wrap: true,
      render: (row) => (
        <span className={styles.typeCell}>
          <span className={styles.primary}>{fieldTypeLabel(row.type)}</span>
          {isExpanded(row) && row.type === 'options' && (
            <span className={styles.secondary}>{optionsSummary(row)}</span>
          )}
        </span>
      ),
    },
    ...ACCESS_ROLES.map<TableColumn<CustomField>>(({ role, header, help }) => ({
      key: role,
      header: <FlagHeader header={header} help={help} />,
      dense: true,
      render: (row) => (
        <StopRowClick className={styles.accessCell}>
          <Select
            id={`custom-field-access-${role}-${row.id}`}
            ariaLabel={`Acesso do ${header.toLowerCase()} · ${row.name}`}
            size="sm"
            searchable={false}
            options={ACCESS_LEVEL_OPTIONS}
            value={accessLevel(row, role)}
            onChange={(value) => isAccessLevel(value) && changeAccess(row, role, value)}
          />
        </StopRowClick>
      ),
    })),
    {
      key: 'availableInFilter',
      header: <FlagHeader header={FILTER_COLUMN.header} help={FILTER_COLUMN.help} />,
      align: 'center',
      dense: true,
      wrap: true,
      render: (row) => (
        <StopRowClick>
          <Toggle
            size="sm"
            checked={row.availableInFilter}
            onChange={(checked) => changeFlag(row, 'availableInFilter', checked)}
            aria-label={`${FILTER_COLUMN.header} · ${row.name}`}
          />
        </StopRowClick>
      ),
    },
    {
      key: 'actions',
      header: 'Ações',
      align: 'center',
      dense: true,
      render: (row) => (
        <StopRowClick className={styles.rowActions}>
          <Button variant="tertiary" size="sm" iconOnly aria-label={`Editar o campo ${row.name}`} onClick={() => openEditor(row)}>
            <Icon name="edit-02" size={16} />
          </Button>
          <Button variant="tertiary" size="sm" iconOnly aria-label={`Excluir o campo ${row.name}`} onClick={() => setPendingDelete(row)}>
            <Icon name="trash-01" size={16} />
          </Button>
        </StopRowClick>
      ),
    },
  ];

  return (
    <>
      <div className={styles.body}>
        <Table<CustomField>
          header={
            <>
              <TableCardHeader
                title="Campos do perfil"
                badge={`${fields.length} ${fields.length === 1 ? 'campo' : 'campos'}`}
                actions={
                  <Button iconLeading={<Icon name="plus" size={20} />} onClick={() => openEditor(null)}>
                    Criar campo
                  </Button>
                }
              />
              <div className={styles.toolbar}>
                <div className={styles.search}>
                  <Input
                    id="custom-field-new-search"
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
          onRowClick={toggleRow}
          sortKey="name"
          sortDirection={sortDirection}
          onSortChange={({ direction }) => {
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
                subtitle="Crie um campo para incluir informações extras no perfil dos colaboradores."
                action={{ label: 'Criar campo', onClick: () => openEditor(null) }}
              />
            )
          }
        />
      </div>

      {editor && (
        <FieldEditorModal
          key={Math.abs(editor.key)}
          open={editorOpen}
          field={editor.field}
          initial={editor.field ? draftFrom(editor.field) : EMPTY_DRAFT}
          fields={fields}
          onClose={closeEditor}
          onSave={save}
        />
      )}
      <DeleteFieldModal field={pendingDelete} onCancel={() => setPendingDelete(null)} onConfirm={deleteField} />
      <TypeChangeModal
        change={pendingType}
        onCancel={() => setPendingType(null)}
        onConfirm={(change) => pendingType && commit(change.field, pendingType.draft, true)}
      />
    </>
  );
}
