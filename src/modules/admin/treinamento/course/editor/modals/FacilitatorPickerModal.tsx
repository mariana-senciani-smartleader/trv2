import { useMemo, useState } from 'react';
import { Button, Checkbox, Icon, Input, Modal, SegmentedControl } from '@smartleader/ui';
import { getInternalFacilitators } from '../../data/options';
import { newId } from '../../data/seed';
import type { Facilitator } from '../../types';
import styles from './modals.module.css';

type Source = 'internal' | 'external';

export interface FacilitatorPickerModalProps {
  selected: Facilitator[];
  onClose: () => void;
  onSave: (facilitators: Facilitator[]) => void;
}

const normalize = (value: string) => value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/**
 * "Selecionar facilitador(es)" · interno (colaborador com e-mail no perfil) ou
 * externo (nome e e-mail), como no SML.
 */
export function FacilitatorPickerModal({ selected, onClose, onSave }: FacilitatorPickerModalProps) {
  const internal = useMemo(() => getInternalFacilitators(), []);
  const [source, setSource] = useState<Source>('internal');
  const [query, setQuery] = useState('');
  const [draft, setDraft] = useState<Facilitator[]>(selected);
  const [external, setExternal] = useState({ name: '', email: '' });

  const results = internal.filter((person) => normalize(person.name).includes(normalize(query))).slice(0, 30);
  const isSelected = (id: string) => draft.some((item) => item.id === id);
  const toggle = (person: Facilitator, checked: boolean) =>
    setDraft((current) => (checked ? [...current, person] : current.filter((item) => item.id !== person.id)));

  const externalValid = external.name.trim() && /\S+@\S+\.\S+/.test(external.email);

  return (
    <Modal
      open
      onClose={onClose}
      title="Selecionar facilitadores"
      subtitle="Responsáveis por facilitar o treinamento · precisam de e-mail no perfil."
      size="md"
      featuredIcon={<Icon name="users-plus" size={24} />}
      headerType="horizontalLeftAligned"
      divider
      /* Lista de pessoas · busca e ações fixas, o corpo rola. */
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
            Salvar ({draft.length})
          </Button>
        </>
      }
    >
      <div className={styles.stack}>
        <SegmentedControl<Source>
          ariaLabel="Tipo de facilitador"
          options={[
            { value: 'internal', label: 'Interno' },
            { value: 'external', label: 'Externo' },
          ]}
          value={source}
          onChange={setSource}
        />
        {source === 'internal' ? (
          <>
            <Input
              id="facilitator-search"
              aria-label="Pesquisar facilitador"
              placeholder="Pesquisar por nome"
              iconLeading={<Icon name="search-lg" size={16} />}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <div className={styles.pickList}>
              {results.length === 0 && <p className={styles.note}>Nenhum colaborador encontrado.</p>}
              {results.map((person) => (
                <div key={person.id} className={styles.pickRow}>
                  <Checkbox
                    aria-label={`Selecionar ${person.name}`}
                    checked={isSelected(person.id)}
                    onChange={(checked) => toggle(person, checked)}
                  />
                  <span className={styles.pickMeta}>
                    {person.name}
                    <small>{person.email}</small>
                  </span>
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            <Input
              id="facilitator-external-name"
              label="Nome"
              required
              value={external.name}
              onChange={(event) => setExternal((current) => ({ ...current, name: event.target.value }))}
            />
            <Input
              id="facilitator-external-email"
              label="E-mail"
              type="email"
              required
              value={external.email}
              onChange={(event) => setExternal((current) => ({ ...current, email: event.target.value }))}
            />
            <div>
              <Button
                variant="secondary"
                iconLeading={<Icon name="user-plus-01" size={16} />}
                disabled={!externalValid}
                onClick={() => {
                  setDraft((current) => [
                    ...current,
                    { id: newId('facilitator'), name: external.name.trim(), email: external.email.trim(), kind: 'external' },
                  ]);
                  setExternal({ name: '', email: '' });
                }}
              >
                Adicionar externo
              </Button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
