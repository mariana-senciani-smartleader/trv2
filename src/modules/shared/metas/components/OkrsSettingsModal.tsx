import { useState } from 'react';
import { Bell, BellOff, Clock, Crown, Settings, User, X } from 'lucide-react';
import { Toggle } from '@smartleader/ui';
import { frequencyLabel, type Frequency } from '../logic/settings';
import { useMetas } from '../../../../hooks/useMetas';
import SettingsFrequencySection from './SettingsFrequencySection';
import styles from '../styles/settingsModal.module.css';

export interface SettingsToastPayload {
  title: string;
  message?: React.ReactNode;
}

interface OkrsSettingsModalProps {
  open: boolean;
  onClose: () => void;
  onSaved?: (toast: SettingsToastPayload) => void;
}

type Section = 'notifications' | 'frequencies';

export default function OkrsSettingsModal({ open, onClose, onSaved }: OkrsSettingsModalProps) {
  if (!open) return null;
  return <OkrsSettingsModalBody onClose={onClose} onSaved={onSaved} />;
}

function OkrsSettingsModalBody({
  onClose,
  onSaved,
}: {
  onClose: () => void;
  onSaved?: (toast: SettingsToastPayload) => void;
}) {
  const { notificationSettings, updateNotificationSettings, weekConfig } = useMetas();
  const [activeSection, setActiveSection] = useState<Section>('notifications');
  const [notificationsEnabled, setNotificationsEnabled] = useState(notificationSettings.enabled);
  const [collaboratorFreq, setCollaboratorFreq] = useState<Frequency>(
    notificationSettings.collaborator,
  );
  const [leaderFreq, setLeaderFreq] = useState<Frequency>(notificationSettings.leader);

  // Não fecha por Escape nem clique fora · só pelo X ou por uma action (item 6).

  const handleSave = () => {
    updateNotificationSettings({
      enabled: notificationsEnabled,
      collaborator: collaboratorFreq,
      leader: leaderFreq,
    });
    if (!notificationsEnabled) {
      onSaved?.({
        title: 'Configurações salvas',
        message: 'Todas as notificações do módulo de OKR estão desativadas.',
      });
    } else {
      onSaved?.({
        title: 'Configurações salvas',
        message: (
          <>
            Colaborador: {frequencyLabel(collaboratorFreq)}
            <br />
            Gestor: {frequencyLabel(leaderFreq)}
          </>
        ),
      });
    }
    onClose();
  };

  const sections: { id: Section; label: string; icon: React.ReactNode }[] = [
    { id: 'notifications', label: 'Notificações', icon: <Bell size={16} strokeWidth={1.67} /> },
    { id: 'frequencies', label: 'Frequências', icon: <Clock size={16} strokeWidth={1.67} /> },
  ];

  return (
    <div className={styles.overlay} role="presentation">
      <div
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="okr-settings-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.header}>
          <div className={styles.headerIcon}>
            <Settings strokeWidth={1.67} />
          </div>
          <div className={styles.headerText}>
            <span id="okr-settings-modal-title" className={styles.headerTitle}>
              Configurações de OKR
            </span>
            <span className={styles.headerSubtitle}>
              Defina como o módulo notifica colaboradores e gestores sobre check-ins
            </span>
          </div>
          <button
            className={styles.closeButton}
            onClick={onClose}
            type="button"
            aria-label="Fechar"
          >
            <X strokeWidth={1.67} />
          </button>
        </div>

        <div className={styles.body}>
          <nav className={styles.sidebar} aria-label="Seções de configurações">
            {sections.map(s => {
              const active = activeSection === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  className={`${styles.sidebarItem} ${active ? styles.sidebarItemActive : ''}`}
                  onClick={() => setActiveSection(s.id)}
                  aria-current={active ? 'page' : undefined}
                >
                  <span className={styles.sidebarItemIcon}>{s.icon}</span>
                  <span className={styles.sidebarItemLabel}>{s.label}</span>
                </button>
              );
            })}
          </nav>

          <div className={styles.content}>
            {activeSection === 'notifications' && (
              <section className={styles.section}>
                <div className={styles.sectionHeader}>
                  <span className={styles.sectionTitle}>Notificações de check-in</span>
                  <span className={styles.sectionSubtitle}>
                    Ative ou desative todas as notificações do módulo de OKR.
                  </span>
                </div>

                <div className={styles.masterCard}>
                  <div className={styles.masterTextBlock}>
                    <span className={styles.masterIcon} aria-hidden="true">
                      {notificationsEnabled ? (
                        <Bell size={16} strokeWidth={2} />
                      ) : (
                        <BellOff size={16} strokeWidth={2} />
                      )}
                    </span>
                    <div className={styles.masterText}>
                      <h3 className={styles.masterTitle}>Ativar notificações do módulo de OKR</h3>
                      <p className={styles.masterHint}>
                        Quando desativado, nenhuma notificação de OKR será enviada a colaboradores ou gestores, independentemente da frequência configurada.
                      </p>
                    </div>
                  </div>
                  <Toggle
                    checked={notificationsEnabled}
                    onChange={setNotificationsEnabled}
                    aria-label="Ativar notificações do módulo de OKR"
                  />
                </div>
              </section>
            )}

            {activeSection === 'frequencies' && (
              <section className={styles.section}>
                <div className={styles.sectionHeader}>
                  <span className={styles.sectionTitle}>Frequência de notificação</span>
                  <span className={styles.sectionSubtitle}>
                    Defina o intervalo de lembretes para colaboradores e gestores.
                  </span>
                </div>

                <SettingsFrequencySection
                  profile="collaborator"
                  icon={<User size={16} strokeWidth={2} />}
                  title="Colaborador"
                  description="Frequência com que o colaborador será notificado para realizar o check-in."
                  value={collaboratorFreq}
                  onChange={setCollaboratorFreq}
                  disabled={!notificationsEnabled}
                  startsOn={weekConfig.startsOn}
                />

                <SettingsFrequencySection
                  profile="leader"
                  icon={<Crown size={16} strokeWidth={2} />}
                  title="Gestor"
                  description="Frequência com que o gestor será notificado sobre os liderados que não realizaram o check-in."
                  value={leaderFreq}
                  onChange={setLeaderFreq}
                  disabled={!notificationsEnabled}
                  startsOn={weekConfig.startsOn}
                />
              </section>
            )}
          </div>
        </div>

        <div className={styles.footer}>
          <button className={styles.buttonCancel} onClick={onClose} type="button">
            Cancelar
          </button>
          <button className={styles.buttonSave} onClick={handleSave} type="button">
            Salvar
          </button>
        </div>
      </div>
    </div>
  );
}
