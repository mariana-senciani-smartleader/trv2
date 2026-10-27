import { useState } from 'react';
import { Button, EmptyState, FolderTabs, Icon, Modal, Sheet, Tag, Tooltip } from '@smartleader/ui';
import {
  createBadge,
  deleteBadge,
  updateBadge,
  useBadges,
  type Badge,
  type BadgeDraft,
  type BadgeSource,
} from '../data/badges';
import { BadgeArt } from './BadgeArt';
import { BadgeFormModal } from './BadgeFormModal';
import styles from './BadgesSheet.module.css';

const TABS: { id: BadgeSource; label: string }[] = [
  { id: 'company', label: 'Emblemas da empresa' },
  { id: 'smartleader', label: 'Emblemas Smartleader' },
];

type FormState = { mode: 'closed' } | { mode: 'create' } | { mode: 'edit'; badge: Badge };

/** Drawer "Emblemas" do admin · lista, cria, edita e exclui os emblemas da empresa. */
export function BadgesSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const badges = useBadges();
  const [tab, setTab] = useState<BadgeSource>('company');
  const [form, setForm] = useState<FormState>({ mode: 'closed' });
  /* Incrementa a cada abertura do modal · remonta o formulário com o estado inicial certo. */
  const [formKey, setFormKey] = useState(0);
  const [pendingDelete, setPendingDelete] = useState<Badge | null>(null);

  const visible = badges.filter((badge) => badge.source === tab);
  const editable = tab === 'company';

  function openForm(next: FormState) {
    setFormKey((key) => key + 1);
    setForm(next);
  }

  function handleSave(draft: BadgeDraft) {
    if (form.mode === 'edit') updateBadge(form.badge.id, draft);
    else createBadge(draft);
    setForm({ mode: 'closed' });
  }

  function confirmDelete() {
    if (pendingDelete) deleteBadge(pendingDelete.id);
    setPendingDelete(null);
  }

  return (
    <>
      <Sheet
        open={open}
        onClose={onClose}
        side="right"
        size="2xl"
        title="Emblemas"
        description="Emblemas concedidos junto com o feedback. Os restritos só aparecem para administradores."
        actions={
          <Button variant="secondary" onClick={onClose}>
            Fechar
          </Button>
        }
      >
        <FolderTabs
          tabs={TABS}
          value={tab}
          onChange={(id) => setTab(id === 'smartleader' ? 'smartleader' : 'company')}
          ariaLabel="Origem dos emblemas"
        >
          <div className={styles.panel}>
            {editable && (
              <div className={styles.toolbar}>
                <Button variant="primary" size="sm" iconLeading={<Icon name="plus" size={16} />} onClick={() => openForm({ mode: 'create' })}>
                  Novo emblema
                </Button>
              </div>
            )}

            {visible.length === 0 ? (
              <EmptyState
                icon={<Icon name="award-01" size={24} />}
                title="Nenhum emblema cadastrado"
                subtitle="Crie emblemas para reconhecer comportamentos nos feedbacks."
              />
            ) : (
              <ul className={styles.grid}>
                {visible.map((badge) => (
                  <li key={badge.id} className={styles.card}>
                    <div className={styles.cardBody}>
                      {badge.adminOnly && (
                        <span className={styles.restricted}>
                          <Tag size="sm" color="warning" leadingIcon={<Icon name="lock-01" size={12} />}>
                            Restrito
                          </Tag>
                        </span>
                      )}
                      <BadgeArt artwork={badge.artwork} imageUrl={badge.imageUrl} />
                      <span className={styles.name}>{badge.name}</span>
                    </div>
                    <div className={styles.actions}>
                      {editable && (
                        <>
                          <Button
                            variant="tertiary"
                            size="sm"
                            iconOnly
                            aria-label={`Editar ${badge.name}`}
                            onClick={() => openForm({ mode: 'edit', badge })}
                          >
                            <Icon name="edit-01" size={16} />
                          </Button>
                          <Button
                            variant="tertiary"
                            size="sm"
                            iconOnly
                            aria-label={`Excluir ${badge.name}`}
                            onClick={() => setPendingDelete(badge)}
                          >
                            <Icon name="trash-01" size={16} />
                          </Button>
                        </>
                      )}
                      <Tooltip
                        text={`${badge.points} pontos`}
                        supportingText={
                          badge.adminOnly
                            ? `${badge.description} Restrito a administradores.`
                            : badge.description
                        }
                      >
                        <Button
                          variant="tertiary"
                          size="sm"
                          iconOnly
                          aria-label={`Detalhes de ${badge.name}`}
                        >
                          <Icon name="info-circle" size={16} />
                        </Button>
                      </Tooltip>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </FolderTabs>
      </Sheet>

      {form.mode !== 'closed' && (
        <BadgeFormModal
          key={formKey}
          open
          badge={form.mode === 'edit' ? form.badge : undefined}
          onSave={handleSave}
          onClose={() => setForm({ mode: 'closed' })}
        />
      )}

      <Modal
        open={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        baseZIndex={200}
        size="sm"
        title="Excluir emblema"
        subtitle={`O emblema "${pendingDelete?.name ?? ''}" deixa de estar disponível para novos feedbacks. Os feedbacks já concedidos não mudam.`}
        featuredIcon={<Icon name="trash-01" size={20} />}
        featuredIconVariant="error"
        actionsType="horizontalRight"
        actions={
          <>
            <Button variant="secondary" onClick={() => setPendingDelete(null)}>
              Cancelar
            </Button>
            <Button variant="destructive-primary" onClick={confirmDelete}>
              Excluir
            </Button>
          </>
        }
      />
    </>
  );
}
