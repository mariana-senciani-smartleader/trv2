import { useMemo, useState } from 'react';
import { Search, UserPlus } from 'lucide-react';
import { AvatarLabelGroup, Button, Checkbox, EmptyState, Input, Modal, Pagination } from '@smartleader/ui';
import styles from './peoplePickerModal.module.css';
import { useMediaQuery } from '../useMediaQuery';

export interface PickablePerson {
  id: string;
  name: string;
  /** Cargo, área ou e-mail · linha secundária. */
  description?: string;
}

interface PeoplePickerModalProps {
  open: boolean;
  onClose: () => void;
  /** Diretório completo · quem já está em `excludedIds` não aparece. */
  people: PickablePerson[];
  excludedIds: string[];
  onConfirm: (ids: string[]) => void;
  title?: string;
  subtitle?: string;
}

const PAGE_SIZE = 8;

function initials(name: string): string {
  return name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? '').join('');
}

/* Escolha de pessoas do diretório · busca, seleção por checkbox e paginação.
   Genérico (não sabe de SIA) · o chamador decide o que fazer com os ids. */
export default function PeoplePickerModal({
  open,
  onClose,
  people,
  excludedIds,
  onConfirm,
  title = 'Adicionar pessoas',
  subtitle,
}: PeoplePickerModalProps) {
  const narrow = useMediaQuery('(max-width: 640px)');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const available = useMemo(() => {
    const excluded = new Set(excludedIds);
    const q = query.trim().toLowerCase();
    return people.filter((p) => !excluded.has(p.id)
      && (!q || p.name.toLowerCase().includes(q) || (p.description ?? '').toLowerCase().includes(q)));
  }, [people, excludedIds, query]);
  const totalPages = Math.max(1, Math.ceil(available.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = available.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function reset() {
    setQuery('');
    setPage(1);
    setSelected(new Set());
  }

  function close() {
    reset();
    onClose();
  }

  function toggle(id: string, next: boolean) {
    setSelected((prev) => {
      const out = new Set(prev);
      if (next) out.add(id);
      else out.delete(id);
      return out;
    });
  }

  function confirm() {
    onConfirm([...selected]);
    close();
  }

  return (
    <Modal
      open={open}
      onClose={close}
      title={title}
      subtitle={subtitle}
      featuredIcon={<UserPlus size={20} strokeWidth={2} />}
      headerType="horizontalLeftAligned"
      size="lg"
      actions={
        <>
          <Button variant="secondary" onClick={close}>Cancelar</Button>
          <Button variant="primary" onClick={confirm} disabled={selected.size === 0}>
            {selected.size === 0 ? 'Adicionar' : `Adicionar ${selected.size} ${selected.size === 1 ? 'pessoa' : 'pessoas'}`}
          </Button>
        </>
      }
    >
      <div className={styles.body}>
        <Input
          size="sm"
          type="search"
          aria-label="Buscar pessoa"
          placeholder="Buscar por nome, cargo ou área"
          iconLeading={<Search size={16} strokeWidth={2} />}
          value={query}
          onChange={(e) => { setQuery(e.target.value); setPage(1); }}
        />
        {available.length === 0 ? (
          <EmptyState
            icon={<Search size={20} strokeWidth={2} />}
            title={query ? 'Ninguém encontrado' : 'Todas as pessoas já foram adicionadas'}
            subtitle={query ? 'Tente outro nome, cargo ou área.' : 'Não há mais ninguém no diretório para adicionar.'}
          />
        ) : (
          <ul className={styles.list}>
            {pageItems.map((p) => (
              <li key={p.id} className={`${styles.row} ${selected.has(p.id) ? styles.rowSelected : ''}`}>
                <Checkbox checked={selected.has(p.id)} onChange={(next) => toggle(p.id, next)}>
                  <AvatarLabelGroup size="sm" initials={initials(p.name)} title={p.name} supportingText={p.description} />
                </Checkbox>
              </li>
            ))}
          </ul>
        )}
        {totalPages > 1 && (
          <Pagination
            page={currentPage}
            totalPages={totalPages}
            onPageChange={setPage}
            variant={narrow ? 'mobile' : 'aligned-right'}
            resultsLabel={`${(currentPage - 1) * PAGE_SIZE + 1}-${Math.min(currentPage * PAGE_SIZE, available.length)} de ${available.length}`}
          />
        )}
      </div>
    </Modal>
  );
}
