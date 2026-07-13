import { useMemo, useState } from 'react';
import { Avatar, Button, Icon, Input, Modal } from '@smartleader/ui';
import { MOCK_COLABORADORES } from '../../../data/mockColaboradores';
import type { Colaborador } from '../../../data/facilitadores-types';
import styles from './ColaboradorPickerModal.module.css';

export interface ColaboradorPickerModalProps {
  open: boolean;
  /** Nome do colaborador atual (modo edição) · pré-seleciona na lista. */
  initialSelectedName?: string;
  onClose: () => void;
  onConfirm: (colaborador: Colaborador) => void;
}

/* Modal de seleção do colaborador que indicou o candidato · single-select com
   busca (padrão simplificado do FacilitadorPickerModal · sem sidebar/etapas).
   Montado sob demanda (o pai só renderiza quando há alvo), então o estado inicia
   limpo/pré-selecionado a cada abertura sem precisar de efeito de reset. */
export function ColaboradorPickerModal({
  open,
  initialSelectedName,
  onClose,
  onConfirm,
}: ColaboradorPickerModalProps) {
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(() =>
    initialSelectedName
      ? MOCK_COLABORADORES.find((c) => c.name === initialSelectedName)?.id ?? null
      : null,
  );
  const isEdit = Boolean(initialSelectedName);

  const results = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return MOCK_COLABORADORES;
    return MOCK_COLABORADORES.filter(
      (c) => c.name.toLowerCase().includes(q) || c.role.toLowerCase().includes(q),
    );
  }, [search]);

  const selected = selectedId ? MOCK_COLABORADORES.find((c) => c.id === selectedId) ?? null : null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Editar indicação' : 'Adicionar indicação'}
      subtitle="Selecione o colaborador que indicou este candidato."
      size="md"
      maxHeight="viewport"
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" disabled={!selected} onClick={() => selected && onConfirm(selected)}>
            Confirmar
          </Button>
        </>
      }
    >
      <div className={styles.body}>
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Pesquisar colaborador..."
          iconLeading={<Icon name="search-md" size={20} />}
          aria-label="Pesquisar colaborador"
        />
        <div className={styles.list} role="listbox" aria-label="Colaboradores">
          {results.length === 0 ? (
            <span className={styles.empty}>Nenhum colaborador encontrado.</span>
          ) : (
            results.map((c) => {
              const active = c.id === selectedId;
              return (
                <button
                  key={c.id}
                  type="button"
                  role="option"
                  aria-selected={active}
                  className={styles.row}
                  data-selected={active || undefined}
                  onClick={() => setSelectedId(c.id)}
                >
                  <Avatar size="sm" initials={c.avatarInitials} color={c.avatarColor} alt={c.name} />
                  <span className={styles.rowText}>
                    <span className={styles.rowName}>{c.name}</span>
                    <span className={styles.rowRole}>{c.role}</span>
                  </span>
                  {active && (
                    <span className={styles.rowCheck} aria-hidden="true">
                      <Icon name="check" size={18} />
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>
    </Modal>
  );
}
