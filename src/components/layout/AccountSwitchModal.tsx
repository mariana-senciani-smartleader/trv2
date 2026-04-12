import { useState, useCallback, useEffect } from 'react';
import { Users, X, Trash2, Plus, Building2, Globe, ArrowLeft, ChevronRight } from 'lucide-react';
import { useLinkedAccounts } from '../../hooks/useLinkedAccounts';
import type { LinkedAccount } from '../../contexts/LinkedAccountsContext';
import styles from './AccountSwitchModal.module.css';

type ModalView = 'list' | 'add-choose';

const ROLE_LABELS: Record<string, string> = {
  admin: 'Admin',
  leader: 'Líder',
  collaborator: 'Colaborador',
};

const ROLE_BADGE_CLASS: Record<string, string> = {
  admin: styles.roleBadgeAdmin,
  leader: styles.roleBadgeLeader,
  collaborator: styles.roleBadgeCollab,
};

function RoleBadge({ role }: { role: string }) {
  return (
    <span className={`${styles.roleBadge} ${ROLE_BADGE_CLASS[role] ?? styles.roleBadgeCollab}`}>
      {ROLE_LABELS[role] ?? role}
    </span>
  );
}

interface AccountSwitchModalProps {
  open: boolean;
  onClose: () => void;
  onSwitchStart?: (account: LinkedAccount) => void;
}

export default function AccountSwitchModal({ open, onClose, onSwitchStart }: AccountSwitchModalProps) {
  const { activeAccount, otherAccounts, removeAccount, isAdmin } = useLinkedAccounts();
  const [closing, setClosing] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [view, setView] = useState<ModalView>('list');

  const handleClose = useCallback(() => {
    setClosing(true);
    setTimeout(() => {
      setClosing(false);
      setRemovingId(null);
      setView('list');
      onClose();
    }, 250);
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') handleClose();
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, handleClose]);

  function handleSwitch(account: LinkedAccount) {
    /* Fire the full-screen overlay IMMEDIATELY — no spinner, no delay */
    onSwitchStart?.(account);
  }

  function handleRemoveConfirm(id: string) {
    removeAccount(id);
    setRemovingId(null);
  }

  if (!open) return null;

  return (
    <div
      className={`${styles.overlay} ${closing ? styles.overlayClosing : ''}`}
      onClick={handleClose}
    >
      <div
        className={`${styles.modal} ${closing ? styles.modalClosing : ''}`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Contas vinculadas"
      >
        {/* Header */}
        <div className={styles.header}>
          {view === 'add-choose' ? (
            <button
              className={styles.closeButton}
              onClick={() => setView('list')}
              type="button"
              aria-label="Voltar"
              style={{ marginRight: 4 }}
            >
              <ArrowLeft size={18} strokeWidth={1.67} />
            </button>
          ) : (
            <div className={styles.headerIcon}>
              <Users strokeWidth={1.67} />
            </div>
          )}
          <div className={styles.headerText}>
            <span className={styles.headerTitle}>
              {view === 'list' ? 'Contas vinculadas' : 'Adicionar conta'}
            </span>
            <span className={styles.headerSubtitle}>
              {view === 'list'
                ? 'Gerencie suas contas e perfis de acesso.'
                : 'Selecione o tipo de conta que deseja vincular.'}
            </span>
          </div>
          <button className={styles.closeButton} onClick={handleClose} type="button" aria-label="Fechar">
            <X size={18} strokeWidth={1.67} />
          </button>
        </div>

        {/* Body — List view */}
        {view === 'list' && (
          <div className={styles.body}>
            {/* Active account */}
            <div>
              <span className={styles.sectionLabel}>Conta ativa</span>
              <div className={styles.activeCard} style={{ marginTop: 8 }}>
                <div className={styles.activeCardAvatar}>
                  <img src={activeAccount.avatarUrl} alt={activeAccount.name} className={styles.activeCardAvatarImg} />
                  <div className={styles.activeCardOnlineDot} />
                </div>
                <div className={styles.activeCardInfo}>
                  <span className={styles.activeCardName}>{activeAccount.name}</span>
                  <span className={styles.activeCardEmail}>{activeAccount.email}</span>
                  <span className={styles.activeCardCompany}>{activeAccount.company.name}</span>
                </div>
                <RoleBadge role={activeAccount.role} />
              </div>
            </div>

            {/* Other accounts */}
            {otherAccounts.length > 0 && (
              <div className={styles.otherSection}>
                <span className={styles.sectionLabel}>
                  Outras contas ({otherAccounts.length})
                </span>
                <div className={styles.otherList}>
                  {otherAccounts.map((account) => (
                    <div key={account.id} className={styles.accountCard}>
                      <img src={account.avatarUrl} alt={account.name} className={styles.accountCardAvatar} />
                      <div
                        className={styles.accountCardInfo}
                        onClick={() => handleSwitch(account)}
                        role="button"
                        tabIndex={0}
                      >
                        <div className={styles.accountCardNameRow}>
                          <span className={styles.accountCardName}>{account.name}</span>
                          <RoleBadge role={account.role} />
                        </div>
                        <span className={styles.accountCardEmail}>{account.email}</span>
                        <span className={styles.accountCardCompany}>{account.company.name}</span>
                      </div>
                      <button
                        className={styles.trashButton}
                        type="button"
                        aria-label={`Remover ${account.name}`}
                        onClick={(e) => { e.stopPropagation(); setRemovingId(account.id); }}
                      >
                        <Trash2 size={14} strokeWidth={1.67} />
                      </button>

                      {removingId === account.id && (
                        <div className={styles.removeConfirm}>
                          <span className={styles.removeConfirmLabel}>Remover esta conta?</span>
                          <button
                            className={styles.removeConfirmCancel}
                            type="button"
                            onClick={(e) => { e.stopPropagation(); setRemovingId(null); }}
                          >
                            Cancelar
                          </button>
                          <button
                            className={styles.removeConfirmDelete}
                            type="button"
                            onClick={(e) => { e.stopPropagation(); handleRemoveConfirm(account.id); }}
                          >
                            Sim, remover
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        )}

        {/* Footer — Add account (admin only, list view only) */}
        {isAdmin && view === 'list' && (
          <div className={styles.footer}>
            <button className={styles.addButton} type="button" onClick={() => setView('add-choose')}>
              <Plus size={16} strokeWidth={1.67} />
              Adicionar conta
            </button>
          </div>
        )}

        {/* Body — Add account choose route */}
        {view === 'add-choose' && (
          <div className={styles.body}>
            <div className={styles.otherSection}>
              <button className={styles.accountCard} type="button">
                <div className={styles.addChoiceIcon}>
                  <Building2 size={20} strokeWidth={1.67} />
                </div>
                <div className={styles.accountCardInfo}>
                  <span className={styles.accountCardName}>Mesma empresa</span>
                  <span className={styles.accountCardEmail}>Vincular outro usuário da {activeAccount.company.name}</span>
                </div>
                <ChevronRight size={14} strokeWidth={1.67} className={styles.addChoiceArrow} />
              </button>

              <button className={styles.accountCard} type="button">
                <div className={styles.addChoiceIcon}>
                  <Globe size={20} strokeWidth={1.67} />
                </div>
                <div className={styles.accountCardInfo}>
                  <span className={styles.accountCardName}>Outra empresa</span>
                  <span className={styles.accountCardEmail}>Inserir código de acesso de outra empresa</span>
                </div>
                <ChevronRight size={14} strokeWidth={1.67} className={styles.addChoiceArrow} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
