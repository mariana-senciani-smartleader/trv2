import { useEffect, useRef, useState } from 'react';
import { Bell, BellOff, Calendar, Crown, Lock, User } from 'lucide-react';
import { Notification, Toggle } from '@smartleader/ui';
import { useMetas } from '../../../../hooks/useMetas';
import { useMetasOkrVersion } from '../../../../hooks/useMetasOkrVersion';
import SettingsFrequencySection from '../components/SettingsFrequencySection';
import SettingsHiddenCyclesSection from '../components/SettingsHiddenCyclesSection';
import SettingsKrEditRolesSection from '../components/SettingsKrEditRolesSection';
import SettingsConfidenceSection from '../components/SettingsConfidenceSection';
import SettingsOrgStatusSection from '../components/SettingsOrgStatusSection';
import SettingsWeekSection from '../components/SettingsWeekSection';
import styles from '../styles/settings.module.css';

const TOAST_DURATION_MS = 3000;

interface ToastState {
  id: number;
  title: string;
  message?: React.ReactNode;
}

/**
 * Cabeçalho de bloco.
 *
 * O mesmo ternário `isV5` estava copiado seis vezes · virou função quando os seis grupos
 * de um item cada foram reagrupados em três blocos de verdade. `first` existe porque o
 * primeiro cabeçalho não leva a margem de topo que separa um bloco do anterior.
 */
function SettingsGroupHeader({
  title,
  icon,
  isV5,
  first = false,
}: {
  title: string;
  icon: React.ReactNode;
  isV5: boolean;
  first?: boolean;
}) {
  return (
    <div
      className={`${isV5 ? styles.introV5 : styles.intro} ${first ? '' : styles.sectionGroupHeader}`.trim()}
    >
      {isV5 ? (
        <h2 className={styles.introTitle}>{title}</h2>
      ) : (
        <div className={styles.introTitleRow}>
          {icon}
          <h2 className={styles.introTitle}>{title}</h2>
        </div>
      )}
    </div>
  );
}

export default function OkrsSettingsTab() {
  const { version } = useMetasOkrVersion();
  const {
    notificationSettings,
    updateNotificationSettings,
  } = useMetas();
  const isV5 = version === 'v5' || version === 'v6' || version === 'v7';
  /**
   * Notificações **aplicam na hora**, como todas as outras configurações da aba.
   *
   * Antes havia cópia local (`useState`) mais um botão "Salvar": era o único item da tela
   * com gravação diferida, e a inconsistência custava duas coisas · a pessoa mexia num
   * radio e não sabia se valia, e o botão no fim da página parecia salvar os outros blocos,
   * que nunca precisaram dele.
   *
   * Ler direto do contexto também corrige um bug latente: a cópia local inicializava UMA
   * vez e nunca ressincronizava, então mudança vinda de fora deixava o formulário mostrando
   * valor velho. `updateNotificationSettings` aceita patch parcial e mescla, então cada
   * controle grava só o próprio campo.
   */
  const { enabled: notificationsEnabled, collaborator: collaboratorFreq, leader: leaderFreq } =
    notificationSettings;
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

  return (
    <div className={isV5 ? styles.shellV5 : styles.shell}>
      {/* Três blocos, não seis cabeçalhos de um item cada.
          Antes cada configuração tinha o seu próprio <h2>, o que é lista com divisória e
          não agrupamento: a pessoa lia seis títulos pra encontrar um controle, e nada dizia
          o que andava junto. Os blocos respondem três perguntas diferentes ·
          QUANDO (o ciclo e suas semanas), COMO SE ATUALIZA (o ritual de check-in) e
          QUEM PODE / QUEM VÊ (governança, que se mexe raramente).
          A ordem segue essa dependência: sem ciclo definido, o resto não tem sobre o que
          incidir. */}

      <SettingsGroupHeader
        first
        title="Ciclo"
        icon={<Calendar size={20} strokeWidth={2} aria-hidden="true" />}
        isV5={isV5}
      />

      {/* Semana antes de "ciclos ocultos" · uma define o que o ciclo É, a outra só escolhe
          quais aparecem no seletor. */}
      <SettingsWeekSection isV5={isV5} />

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

      <SettingsGroupHeader
        title="Check-in"
        icon={<Bell size={20} strokeWidth={2} aria-hidden="true" />}
        isV5={isV5}
      />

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
          onChange={enabled => updateNotificationSettings({ enabled })}
          aria-label="Ativar notificações do módulo de OKR"
        />
      </section>

      <SettingsFrequencySection
        profile="collaborator"
        icon={<User size={16} strokeWidth={2} />}
        title="Colaborador"
        description="Frequência com que o colaborador será notificado para realizar o check-in."
        value={collaboratorFreq}
        onChange={collaborator => updateNotificationSettings({ collaborator })}
        disabled={!notificationsEnabled}
        isV5={isV5}
      />

      <SettingsFrequencySection
        profile="leader"
        icon={<Crown size={16} strokeWidth={2} />}
        title="Gestor"
        description="Frequência com que o gestor será notificado sobre os liderados que não realizaram o check-in."
        value={leaderFreq}
        onChange={leader => updateNotificationSettings({ leader })}
        disabled={!notificationsEnabled}
        isV5={isV5}
      />

      {/* Confiança fecha o bloco do check-in · é o que a pessoa declara junto de atualizar
          o KR, não uma configuração de tela. */}
      <SettingsConfidenceSection isV5={isV5} />

      <SettingsGroupHeader
        title="Permissões e visibilidade"
        icon={<Lock size={20} strokeWidth={2} aria-hidden="true" />}
        isV5={isV5}
      />

      {/* Quem PODE mexer, e depois quem VÊ · as duas únicas configs de governança. */}
      <SettingsKrEditRolesSection isV5={isV5} />

      <SettingsOrgStatusSection isV5={isV5} />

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
