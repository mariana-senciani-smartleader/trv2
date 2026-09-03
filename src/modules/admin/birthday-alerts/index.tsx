import { useState } from 'react';
import { ModuleHeader } from '@smartleader/ui';
import BirthdayAlertsSettingsView from './views/BirthdayAlertsSettingsView';
import BirthdayAlertsEmailView from './views/BirthdayAlertsEmailView';
import { useBirthdayAlertsSettings } from './hooks/useBirthdayAlertsSettings';
import styles from './styles/birthday-alerts.module.css';

const SETTINGS_TAB = 'Configuração';
const EMAIL_TAB = 'E-mail';

/** Setup · Configurações Gerais · Alerta para Aniversariantes. */
export default function BirthdayAlertsModule() {
  const form = useBirthdayAlertsSettings();
  const [selectedTab, setSelectedTab] = useState(SETTINGS_TAB);

  /* A aba E-mail só existe com mensagens personalizadas ligadas. */
  const emailTabEnabled = form.settings.customMessages;

  /* Derivado, não effect: desligar o toggle com a aba E-mail aberta volta pra
     Configuração, e religar devolve o usuário onde ele estava. Sem isso o Tabs
     casaria a aba ativa por label e renderizaria a desabilitada como ativa. */
  const activeTab = emailTabEnabled ? selectedTab : SETTINGS_TAB;

  const tabs = [
    { label: SETTINGS_TAB, active: activeTab === SETTINGS_TAB },
    {
      label: EMAIL_TAB,
      active: activeTab === EMAIL_TAB,
      disabled: !emailTabEnabled,
      /* Aba desabilitada sem motivo é beco sem saída · o tooltip diz onde
         destravar. Só existe enquanto está desabilitada. */
      tooltip: emailTabEnabled
        ? undefined
        : 'Ligue "Habilitar mensagens personalizadas" na aba Configuração para editar o e-mail',
    },
  ];

  function handleTabChange(label: string) {
    if (label === EMAIL_TAB && !emailTabEnabled) return;
    setSelectedTab(label);
  }

  return (
    <div>
      <ModuleHeader
        title="Alerta para Aniversariantes"
        subtitle="Quem é avisado sobre os aniversários do dia, por onde e em que horário"
        tabs={tabs}
        onTabChange={handleTabChange}
      />
      <div className={styles.body}>
        {activeTab === EMAIL_TAB ? (
          <BirthdayAlertsEmailView form={form} />
        ) : (
          <BirthdayAlertsSettingsView form={form} />
        )}
      </div>
    </div>
  );
}
