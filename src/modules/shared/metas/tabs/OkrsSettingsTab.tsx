import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Bell, BellOff, Calendar, Crown, Lock, User } from 'lucide-react';
import { Button, Notification, Toggle } from '@smartleader/ui';
import { useMetas } from '../../../../hooks/useMetas';
import { useMetasOkrVersion } from '../../../../hooks/useMetasOkrVersion';
import SettingsFrequencySection from '../components/SettingsFrequencySection';
import SettingsKrEditRolesSection from '../components/SettingsKrEditRolesSection';
import SettingsConfidenceSection from '../components/SettingsConfidenceSection';
import SettingsOrgStatusSection from '../components/SettingsOrgStatusSection';
import SettingsWeekSection from '../components/SettingsWeekSection';
import type { NotificationSettings } from '../logic/settings';
import type { ConfidenceSettings } from '../logic/confidence';
import type { KrEditRole } from '../logic/visibility';
import type { WeekConfig } from '../logic/overview';
import styles from '../styles/settings.module.css';

const TOAST_DURATION_MS = 3000;

interface ToastState {
  id: number;
  title: string;
  message?: React.ReactNode;
}

/** Tudo que a aba edita antes de gravar · um objeto só, pra o "sujo" ser uma
 *  comparação e não seis. A reabilitação de ciclo NÃO entra: é ação, não config. */
interface SettingsDraft {
  notifications: NotificationSettings;
  confidence: ConfidenceSettings;
  krEditRoles: KrEditRole[];
  orgStatusVisible: boolean;
  week: WeekConfig;
}

interface OkrsSettingsTabProps {
  /** Destino do "Voltar" · a aba de onde a pessoa veio ao entrar em Configurações. */
  onBack: () => void;
}

/**
 * Grupo de configurações · rótulo à ESQUERDA, controles à direita (V5+).
 *
 * Segue o modelo das Configurações de formulário do Desempenho, que é o padrão da
 * casa pra tela de configuração longa: a coluna de rótulo acompanha o grupo inteiro
 * enquanto se rola, em vez de o cabeçalho sair do topo e deixar o controle órfão.
 *
 * Nas versões dormentes do A/B (v1 a v4) nada muda · elas seguem com o `<h2>` de
 * largura inteira e os cards, que é a referência congelada do teste.
 */
function SettingsGroup({
  title,
  description,
  icon,
  isV5,
  first = false,
  children,
}: {
  title: string;
  description: string;
  icon: React.ReactNode;
  isV5: boolean;
  first?: boolean;
  children: React.ReactNode;
}) {
  if (!isV5) {
    return (
      <>
        <div className={`${styles.intro} ${first ? '' : styles.sectionGroupHeader}`.trim()}>
          <div className={styles.introTitleRow}>
            {icon}
            <h2 className={styles.introTitle}>{title}</h2>
          </div>
        </div>
        {children}
      </>
    );
  }

  return (
    <section className={`${styles.groupV5} ${first ? styles.groupV5First : ''}`.trim()}>
      <div className={styles.groupLabel}>
        <h2 className={styles.groupTitle}>{title}</h2>
        <p className={styles.groupDesc}>{description}</p>
      </div>
      <div className={styles.groupContent}>{children}</div>
    </section>
  );
}

export default function OkrsSettingsTab({ onBack }: OkrsSettingsTabProps) {
  const { version } = useMetasOkrVersion();
  const {
    notificationSettings,
    updateNotificationSettings,
    confidenceSettings,
    updateConfidenceSettings,
    krEditRoles,
    setKrEditRoles,
    orgStatusVisibleToCollaborator,
    setOrgStatusVisibleToCollaborator,
    weekConfig,
    setWeekConfig,
    viewerUnit,
    unitAdminCanConfigure,
    setUnitAdminCanConfigure,
  } = useMetas();
  const isV5 = version === 'v5' || version === 'v6' || version === 'v7';

  /**
   * **A aba grava no Salvar, não no ato.** (Decisão do PO, 15/09/2026 · reverte a de
   * 19/08/2026, que tinha tirado o botão.) Gravação automática não é o comportamento
   * padrão do produto, e uma tela de configuração que aplica sozinha não dá à pessoa
   * o momento de conferir o conjunto antes de valer.
   *
   * Por isso os controles são CONTROLADOS por este rascunho, e não leem o contexto
   * direto: as seções viraram `value`/`onChange` puros e não sabem que existe contexto.
   *
   * O rascunho nasce do contexto UMA vez (`useState` com inicializador) · ressincronizar
   * a cada render jogaria fora o que a pessoa está editando. A contrapartida é que
   * mudança vinda de fora enquanto a aba está aberta não aparece aqui, o que é o
   * comportamento certo pra um formulário com Salvar.
   */
  const [draft, setDraft] = useState<SettingsDraft>(() => ({
    notifications: notificationSettings,
    confidence: confidenceSettings,
    krEditRoles,
    orgStatusVisible: orgStatusVisibleToCollaborator,
    week: weekConfig,
  }));

  /* O que está GRAVADO agora · a régua do "sujo". Comparação estrutural porque os
     valores são objetos e arrays: identidade mudaria a cada patch mesmo com o mesmo
     conteúdo, e o Salvar acenderia sozinho. */
  const saved: SettingsDraft = {
    notifications: notificationSettings,
    confidence: confidenceSettings,
    krEditRoles,
    orgStatusVisible: orgStatusVisibleToCollaborator,
    week: weekConfig,
  };
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);

  const {
    enabled: notificationsEnabled,
    collaborator: collaboratorFreq,
    leader: leaderFreq,
  } = draft.notifications;

  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimer = useRef<number | null>(null);

  const handleSave = () => {
    updateNotificationSettings(draft.notifications);
    updateConfidenceSettings(draft.confidence);
    setKrEditRoles(draft.krEditRoles);
    setOrgStatusVisibleToCollaborator(draft.orgStatusVisible);
    setWeekConfig(draft.week);
    setToast({
      id: Date.now(),
      title: 'Configurações salvas',
      message: 'As alterações já valem para todo o módulo de OKR.',
    });
  };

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
      {/* Três grupos, não seis cabeçalhos de um item cada.
          Antes cada configuração tinha o seu próprio <h2>, o que é lista com divisória e
          não agrupamento: a pessoa lia seis títulos pra encontrar um controle, e nada
          dizia o que andava junto. Os grupos respondem três perguntas diferentes ·
          QUANDO (o ciclo e suas semanas), COMO SE ATUALIZA (o ritual de check-in) e
          QUEM PODE / QUEM VÊ (governança, que se mexe raramente).
          A ordem segue essa dependência: sem ciclo definido, o resto não tem sobre o que
          incidir. */}

      <SettingsGroup
        first
        title="Ciclo"
        description="Defina em que dia a semana do ciclo abre · é ele que ancora o eixo da Saúde do Ciclo e a cobrança do check-in."
        icon={<Calendar size={20} strokeWidth={2} aria-hidden="true" />}
        isV5={isV5}
      >
        <SettingsWeekSection
          isV5={isV5}
          value={draft.week}
          onChange={week => setDraft(d => ({ ...d, week }))}
          readOnly={!!viewerUnit}
        />
      </SettingsGroup>

      <SettingsGroup
        title="Check-in"
        description="Defina com que frequência o sistema cobra a atualização dos KRs e o que o responsável declara junto dela."
        icon={<Bell size={20} strokeWidth={2} aria-hidden="true" />}
        isV5={isV5}
      >
        <section
          className={
            isV5 ? styles.settingRow : `${styles.sectionCard} ${styles.masterCard}`
          }
        >
          {isV5 ? (
            <span className={styles.settingRowControl}>
              <Toggle
                checked={notificationsEnabled}
                onChange={enabled =>
                  setDraft(d => ({ ...d, notifications: { ...d.notifications, enabled } }))
                }
                aria-label="Ativar notificações do módulo de OKR"
              />
            </span>
          ) : null}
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
                Quando desativado, nenhuma notificação de OKR será enviada a colaboradores
                ou gestores, independentemente da frequência configurada.
              </p>
            </div>
          </div>
          {!isV5 && (
            <Toggle
              checked={notificationsEnabled}
              onChange={enabled =>
                  setDraft(d => ({ ...d, notifications: { ...d.notifications, enabled } }))
                }
              aria-label="Ativar notificações do módulo de OKR"
            />
          )}
        </section>

        <SettingsFrequencySection
          profile="collaborator"
          icon={<User size={16} strokeWidth={2} />}
          title="Colaborador"
          description="Frequência com que o colaborador será notificado para realizar o check-in."
          value={collaboratorFreq}
          onChange={collaborator =>
            setDraft(d => ({ ...d, notifications: { ...d.notifications, collaborator } }))
          }
          disabled={!notificationsEnabled}
          startsOn={draft.week.startsOn}
          isV5={isV5}
        />

        <SettingsFrequencySection
          profile="leader"
          icon={<Crown size={16} strokeWidth={2} />}
          title="Gestor"
          description="Frequência com que o gestor será notificado sobre os liderados que não realizaram o check-in."
          value={leaderFreq}
          onChange={leader =>
            setDraft(d => ({ ...d, notifications: { ...d.notifications, leader } }))
          }
          disabled={!notificationsEnabled}
          startsOn={draft.week.startsOn}
          isV5={isV5}
        />

        {/* Confiança fecha o grupo do check-in · é o que a pessoa declara junto de
            atualizar o KR, não uma configuração de tela. */}
        <SettingsConfidenceSection
          isV5={isV5}
          value={draft.confidence}
          onChange={patch =>
            setDraft(d => ({ ...d, confidence: { ...d.confidence, ...patch } }))
          }
        />
      </SettingsGroup>

      <SettingsGroup
        title="Permissões e visibilidade"
        description="Defina quem pode editar os KRs e quem enxerga o resultado da organização."
        icon={<Lock size={20} strokeWidth={2} aria-hidden="true" />}
        isV5={isV5}
      >
        {/* Quem PODE mexer, e depois quem VÊ · as duas únicas configs de governança. */}
        {/* Delegação de configuração · SÓ o Administrador da conta vê. Pro Admin comum
            este toggle seria a chave da própria porta, e desligá-lo o trancaria do lado
            de fora sem conseguir voltar. Fica fora do rascunho porque é chave de acesso,
            não configuração de operação: enfileirá-la no Salvar deixaria a aba em estado
            "vou perder o acesso quando salvar". */}
        {!viewerUnit && (
          <section className={isV5 ? styles.settingRow : styles.sectionCard}>
            {isV5 && (
              <span className={styles.settingRowControl}>
                <Toggle
                  checked={unitAdminCanConfigure}
                  onChange={setUnitAdminCanConfigure}
                  aria-label="Administrador comum pode editar as Configurações"
                />
              </span>
            )}
            <div className={styles.masterTextBlock}>
              <div className={styles.masterText}>
                <h3 className={styles.masterTitle}>
                  Administrador comum pode editar as Configurações
                </h3>
                <p className={styles.masterHint}>
                  Permite que o Administrador comum ajuste as configurações da unidade
                  dele. Desativado, a aba Configurações não aparece para esse perfil e a
                  unidade segue o padrão da conta.
                </p>
              </div>
            </div>
            {!isV5 && (
              <Toggle
                checked={unitAdminCanConfigure}
                onChange={setUnitAdminCanConfigure}
                aria-label="Administrador comum pode editar as Configurações"
              />
            )}
          </section>
        )}

        <SettingsKrEditRolesSection
          isV5={isV5}
          value={draft.krEditRoles}
          onChange={roles => setDraft(d => ({ ...d, krEditRoles: roles }))}
        />

        <SettingsOrgStatusSection
          isV5={isV5}
          value={draft.orgStatusVisible}
          onChange={visible => setDraft(d => ({ ...d, orgStatusVisible: visible }))}
        />
      </SettingsGroup>

      {/* Barra de ações · fixa no rodapé, independente do scroll. Os botões ficam à
          direita, com o Salvar na extremidade · a ação primária é a última coisa no
          caminho de leitura. O Salvar nasce DESABILITADO e só acende com alteração
          pendente: aceso sem nada pra gravar, ele convida ao clique que não faz nada e
          ainda deixa dúvida se salvou. */}
      <div className={styles.footerBar}>
        <Button
          variant="secondary"
          size="md"
          iconLeading={<ArrowLeft size={16} strokeWidth={2} />}
          onClick={onBack}
        >
          Voltar
        </Button>
        <Button variant="primary" size="md" disabled={!dirty} onClick={handleSave}>
          Salvar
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
