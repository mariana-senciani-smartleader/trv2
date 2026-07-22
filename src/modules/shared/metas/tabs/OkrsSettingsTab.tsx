import { useEffect, useRef, useState } from 'react';
import { Bell, BellOff, Calendar, Crown, Lock, User } from 'lucide-react';
import { Button, Notification, Toggle } from '@smartleader/ui';
import { frequencyLabel, type Frequency } from '../logic/settings';
import { useMetas } from '../../../../hooks/useMetas';
import { useMetasOkrVersion } from '../../../../hooks/useMetasOkrVersion';
import SettingsFrequencySection from '../components/SettingsFrequencySection';
import SettingsHiddenCyclesSection from '../components/SettingsHiddenCyclesSection';
import SettingsSimulatedDateSection from '../components/SettingsSimulatedDateSection';
import SettingsCycleAuditSection from '../components/SettingsCycleAuditSection';
import styles from '../styles/settings.module.css';

const TOAST_DURATION_MS = 3000;

interface ToastState {
  id: number;
  title: string;
  message?: React.ReactNode;
}

export default function OkrsSettingsTab() {
  const { version } = useMetasOkrVersion();
  const {
    krEditRestrictedToManager,
    setKrEditRestrictedToManager,
    notificationSettings,
    updateNotificationSettings,
  } = useMetas();
  const isV5 = version === 'v5' || version === 'v6' || version === 'v7';
  const [notificationsEnabled, setNotificationsEnabled] = useState(notificationSettings.enabled);
  const [collaboratorFreq, setCollaboratorFreq] = useState<Frequency>(
    notificationSettings.collaborator,
  );
  const [leaderFreq, setLeaderFreq] = useState<Frequency>(notificationSettings.leader);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimer = useRef<number | null>(null);

  useEffect(() => {
    if (!toast) return;
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), TOAST_DURATION_MS);
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, [toast]);

  const handleSave = () => {
    updateNotificationSettings({
      enabled: notificationsEnabled,
      collaborator: collaboratorFreq,
      leader: leaderFreq,
    });
    if (!notificationsEnabled) {
      setToast({
        id: Date.now(),
        title: 'Configurações salvas',
        message: 'Todas as notificações do módulo de OKR estão desativadas.',
      });
      return;
    }
    setToast({
      id: Date.now(),
      title: 'Configurações salvas',
      message: (
        <>
          Colaborador: {frequencyLabel(collaboratorFreq)}
          <br />
          Gestor: {frequencyLabel(leaderFreq)}
        </>
      ),
    });
  };

  return (
    <div className={isV5 ? styles.shellV5 : styles.shell}>
      <div className={isV5 ? styles.introV5 : styles.intro}>
        {isV5 ? (
          <h2 className={styles.introTitle}>Notificações de check-in</h2>
        ) : (
          <div className={styles.introTitleRow}>
            <Bell size={20} strokeWidth={2} aria-hidden="true" />
            <h2 className={styles.introTitle}>Notificações de check-in</h2>
          </div>
        )}
      </div>

      <section className={isV5 ? styles.sectionRowV5 : `${styles.sectionCard} ${styles.masterCard}`}>
        <div className={styles.masterTextBlock}>
          {!isV5 && (
            <span className={styles.masterIcon} aria-hidden="true">
              {notificationsEnabled ? (
                <Bell size={16} strokeWidth={2} />
              ) : (
                <BellOff size={16} strokeWidth={2} />
              )}
            </span>
          )}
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
      </section>

      <SettingsFrequencySection
        profile="collaborator"
        icon={<User size={16} strokeWidth={2} />}
        title="Colaborador"
        description="Frequência com que o colaborador será notificado para realizar o check-in."
        value={collaboratorFreq}
        onChange={setCollaboratorFreq}
        disabled={!notificationsEnabled}
        isV5={isV5}
      />

      <SettingsFrequencySection
        profile="leader"
        icon={<Crown size={16} strokeWidth={2} />}
        title="Gestor"
        description="Frequência com que o gestor será notificado sobre os liderados que não realizaram o check-in."
        value={leaderFreq}
        onChange={setLeaderFreq}
        disabled={!notificationsEnabled}
        isV5={isV5}
      />

      <div className={`${isV5 ? styles.introV5 : styles.intro} ${styles.sectionGroupHeader}`}>
        {isV5 ? (
          <h2 className={styles.introTitle}>Ciclo</h2>
        ) : (
          <div className={styles.introTitleRow}>
            <Calendar size={20} strokeWidth={2} aria-hidden="true" />
            <h2 className={styles.introTitle}>Ciclo</h2>
          </div>
        )}
      </div>

      <SettingsHiddenCyclesSection
        isV5={isV5}
        onRestored={count =>
          setToast({
            id: Date.now(),
            title: count > 1 ? 'Ciclos reabilitados' : 'Ciclo reabilitado',
            message:
              count > 1
                ? `${count} ciclos voltaram a aparecer no seletor da tela de OKR.`
                : 'O ciclo voltou a aparecer no seletor da tela de OKR.',
          })
        }
      />

      <SettingsSimulatedDateSection
        isV5={isV5}
        onChanged={message =>
          setToast({ id: Date.now(), title: 'Data simulada atualizada', message })
        }
      />

      <SettingsCycleAuditSection isV5={isV5} />

      <div className={`${isV5 ? styles.introV5 : styles.intro} ${styles.sectionGroupHeader}`}>
        {isV5 ? (
          <h2 className={styles.introTitle}>Edição de KR</h2>
        ) : (
          <div className={styles.introTitleRow}>
            <Lock size={20} strokeWidth={2} aria-hidden="true" />
            <h2 className={styles.introTitle}>Edição de KR</h2>
          </div>
        )}
      </div>

      <section className={isV5 ? styles.sectionRowV5 : `${styles.sectionCard} ${styles.masterCard}`}>
        <div className={styles.masterTextBlock}>
          {!isV5 && (
            <span className={styles.masterIcon} aria-hidden="true">
              <Lock size={16} strokeWidth={2} />
            </span>
          )}
          <div className={styles.masterText}>
            <h3 className={styles.masterTitle}>Restringir edição de KR ao Gestor</h3>
            <p className={styles.masterHint}>
              {krEditRestrictedToManager ? (
                <>
                  <strong>Ativado</strong>, apenas Gestores e Administradores editam os KRs. O
                  Colaborador só visualiza · o item "Editar" some do menu dele.
                </>
              ) : (
                <>
                  <strong>Desativado</strong>, o Colaborador pode editar os KRs sob sua
                  responsabilidade.
                </>
              )}
            </p>
          </div>
        </div>
        <Toggle
          checked={krEditRestrictedToManager}
          onChange={setKrEditRestrictedToManager}
          aria-label="Restringir edição de KR ao Gestor"
        />
      </section>

      <div className={isV5 ? styles.saveAreaV5 : styles.saveArea}>
        <Button variant="primary" size="md" onClick={handleSave}>
          Salvar configurações
        </Button>
      </div>

      {toast && (
        <div className={styles.toastWrap}>
          <Notification
            type="icon"
            color="success"
            title={toast.title}
            description={toast.message}
            onClose={() => setToast(null)}
          />
        </div>
      )}
    </div>
  );
}
