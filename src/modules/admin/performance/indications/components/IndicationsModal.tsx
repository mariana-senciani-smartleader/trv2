import { useState } from 'react';
import { Alert, Avatar, Button, Checkbox, EmptyState, Icon, Input, Modal, Tooltip } from '@smartleader/ui';
import { useToast } from '../../../../collaborator/pdi/hooks/useToast';
import { PEOPLE, findPerson } from '../data/people';
import { nextIndicationId, nowStamp, updateIndications, useIndications } from '../data/store';
import {
  acknowledgeRejections,
  canSend,
  indicablePeople,
  initialsOf,
  isValidItem,
  maxSlots,
  myIndication,
  rejectionMessage,
  roleLine,
  saveMyIndication,
  toggleIndicated,
} from '../rules/indications';
import type { IndicationItem } from '../types';
import styles from './indications.module.css';

interface IndicationsModalProps {
  evaluationId: string;
  me: string;
  today: string;
  onClose: () => void;
}

const STATUS_LABEL = { accepted: 'Aprovado', rejected: 'Rejeitado', pending: 'Aguardando' } as const;

/**
 * "Indicações" (`IndicationsModal.vue`) · o usuário logado indica quem gostaria
 * que o avaliasse. À direita, os círculos das obrigatórias e das opcionais; à
 * esquerda, o painel que na produção desliza por cima da ilustração: a lista
 * "Avaliadores" ou a "Mensagem" de quem rejeitou. O rascunho só vai pro store
 * no "Enviar", inclusive o "Entendi".
 */
export function IndicationsModal({ evaluationId, me, today, onClose }: IndicationsModalProps) {
  const toast = useToast();
  const data = useIndications(evaluationId);
  const [items, setItems] = useState<IndicationItem[]>(() => (data ? (myIndication(data, me)?.items ?? []) : []));
  const [panel, setPanel] = useState<'evaluators' | 'message'>('evaluators');
  const [search, setSearch] = useState('');
  const [sending, setSending] = useState(false);
  if (!data) return null;

  const { config } = data;
  const valid = items.filter(isValidItem);
  /* Uma rejeição desfeita pelo admin pode deixar mais indicações válidas que o
     máximo · os círculos crescem para nenhuma sumir. */
  const optional = Math.max(0, Math.max(maxSlots(config), valid.length) - config.required);
  const rejection = rejectionMessage(items);
  const rejectedBy = items.find((item) => item.status === 'rejected' && !item.unallowed)?.rejectedBy ?? '';
  const notification = myIndication(data, me)?.notification ?? '';
  const people = indicablePeople(data, me, PEOPLE, today, search);

  function handleToggle(personId: string, checked: boolean) {
    const result = toggleIndicated(items, personId, checked, config);
    if (result.error) {
      toast.show({ message: result.error, variant: 'error' });
      return;
    }
    setItems(result.items);
  }

  function handleSlotClick(item: IndicationItem | undefined) {
    if (item?.status === 'accepted') return;
    setPanel(item?.status === 'rejected' ? 'message' : 'evaluators');
  }

  function handleSend() {
    setSending(true);
    updateIndications(evaluationId, (current) => saveMyIndication(current, me, items, nextIndicationId(), findPerson(me)?.name ?? '', nowStamp()));
    toast.show({ message: 'Indicação Salva! Sua indicação foi salva com sucesso.' });
    onClose();
  }

  function slot(item: IndicationItem | undefined, key: string) {
    if (!item) {
      return (
        <Tooltip key={key} text="Indicar um novo avaliador.">
          <button type="button" className={styles.slotEmpty} aria-label="Indicar um novo avaliador" onClick={() => handleSlotClick(undefined)}>
            <Icon name="plus" size={20} />
          </button>
        </Tooltip>
      );
    }
    const person = findPerson(item.indicatedId);
    const name = person?.name ?? item.indicatedId;
    const state = item.status ?? 'pending';
    return (
      <Tooltip key={key} text={name} supportingText={`${roleLine(person)} · ${STATUS_LABEL[state]}`}>
        <button
          type="button"
          className={`${styles.slot} ${styles[`slot-${state}`]}`}
          aria-label={`${name} · ${STATUS_LABEL[state]}`}
          onClick={() => handleSlotClick(item)}
        >
          <Avatar size="xl" src={person?.avatarUrl} initials={initialsOf(name)} alt={name} />
          {state === 'accepted' && (
            <span className={`${styles.seal} ${styles.sealSuccess}`}>
              <Icon name="check-circle" size={20} />
            </span>
          )}
          {state === 'rejected' && (
            <span className={`${styles.seal} ${styles.sealError}`}>
              <Icon name="alert-circle" size={20} />
            </span>
          )}
        </button>
      </Tooltip>
    );
  }

  return (
    <Modal
      open
      onClose={onClose}
      dismissible={false}
      size="xl"
      maxWidth="64rem"
      maxHeight="viewport"
      featuredIcon={<Icon name="target-04" size={24} />}
      title="Indicações"
      subtitle="Utilize as opções abaixo para indicar quem você gostaria que o avaliasse."
      actionsType="horizontalRight"
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            Fechar
          </Button>
          <Button variant="primary" loading={sending} disabled={!canSend(items, config)} onClick={handleSend}>
            Enviar
          </Button>
        </>
      }
    >
      <div className={styles.indicateLayout}>
        <aside className={styles.panel} aria-label={panel === 'message' ? 'Mensagem' : 'Avaliadores'}>
          {panel === 'message' ? (
            <div className={styles.message}>
              <h3 className={styles.panelTitle}>Mensagem</h3>
              <div className={styles.messageFrom}>
                <Icon name="alert-circle" size={24} />
                <span>
                  Mensagem do
                  <strong>{rejectedBy}</strong>
                </span>
              </div>
              <p className={styles.messageBody}>{notification || 'Nenhuma mensagem foi enviada junto da rejeição.'}</p>
              <Button
                variant="secondary"
                iconLeading={<Icon name="thumbs-up" size={20} />}
                onClick={() => {
                  setItems(acknowledgeRejections(items));
                  setPanel('evaluators');
                }}
              >
                Entendi
              </Button>
            </div>
          ) : (
            <>
              <h3 className={styles.panelTitle}>Avaliadores</h3>
              <Input
                type="search"
                size="sm"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Digite sua busca"
                aria-label="Buscar avaliadores"
                iconTrailing={<Icon name="search-lg" size={20} />}
              />
              <ul className={styles.peopleList}>
                {people.length === 0 && (
                  <li className={styles.peopleEmpty}>
                    <EmptyState icon={<Icon name="search-lg" size={24} />} title="Ops! Nenhum colaborador encontrado." />
                  </li>
                )}
                {people.map(({ person, unallowed }) => {
                  const item = items.find((entry) => entry.indicatedId === person.id && isValidItem(entry));
                  const row = (
                    <Checkbox
                      size="sm"
                      checked={Boolean(item) || unallowed}
                      disabled={unallowed || item?.status === 'accepted'}
                      onChange={(checked) => handleToggle(person.id, checked)}
                      aria-label={person.name}
                    >
                      <span className={styles.personRow}>
                        <span className={unallowed ? styles.avatarBlocked : undefined}>
                          <Avatar size="sm" src={person.avatarUrl} initials={initialsOf(person.name)} alt={person.name} />
                        </span>
                        <span className={styles.personText}>
                          <span className={styles.personName}>{person.name}</span>
                          <span className={styles.personRole}>{roleLine(person)}</span>
                        </span>
                      </span>
                    </Checkbox>
                  );
                  return (
                    <li key={person.id} className={styles.peopleItem}>
                      {unallowed ? (
                        <Tooltip text="Você já indicou essa pessoa, mas a indicação não foi aceita." side="right">
                          {row}
                        </Tooltip>
                      ) : (
                        row
                      )}
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </aside>

        <section className={styles.slotsArea} aria-label="Indicações">
          {rejection && (
            <Alert
              color="error"
              title={rejection}
              description="Clique no balão para verificar o motivo, e selecione outro avaliador."
            />
          )}
          {config.required > 0 && (
            <div className={styles.slotGroup}>
              <h4 className={`${styles.slotGroupTitle} ${styles.slotGroupRequired}`}>Indicações Obrigatórias</h4>
              <div className={styles.slots}>{Array.from({ length: config.required }, (_, i) => slot(valid[i], `r${i}`))}</div>
            </div>
          )}
          {optional > 0 && (
            <div className={styles.slotGroup}>
              <h4 className={styles.slotGroupTitle}>Indicações Opcionais</h4>
              <div className={styles.slots}>
                {Array.from({ length: optional }, (_, i) => slot(valid[config.required + i], `o${i}`))}
              </div>
            </div>
          )}
        </section>
      </div>
    </Modal>
  );
}
