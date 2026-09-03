import {
  Button,
  Checkbox,
  ContentContainer,
  InternalContainer,
  Radio,
  Select,
  Toggle,
} from '@smartleader/ui';
import {
  ANNIVERSARY_TYPE_FIELDS,
  AUDIENCE_OPTIONS,
  CHANNEL_FIELDS,
  COMPANY_TIMEZONE,
  ENABLED_OPTIONS,
  TIME_OPTIONS,
} from '../data/settings';
import type { BirthdayAlertsForm } from '../hooks/useBirthdayAlertsSettings';
import styles from './BirthdayAlertsSettingsView.module.css';

const TIME_FIELD_ID = 'birthday-alerts-time';
const AUDIENCE_GROUP = 'birthday-alerts-audience';

export interface BirthdayAlertsSettingsViewProps {
  form: BirthdayAlertsForm;
}

/** Aba Configuração · quem é avisado, por onde e em que horário. */
export default function BirthdayAlertsSettingsView({ form }: BirthdayAlertsSettingsViewProps) {
  const { settings, isSaved, patch, setChannel, setAnniversaryType, markSaved } = form;

  return (
    <ContentContainer padding="none">
      <InternalContainer>
        <form
          className={styles.form}
          onSubmit={(event) => {
            event.preventDefault();
            markSaved();
          }}
        >
          <div className={styles.field}>
            <Select
              id="birthday-alerts-enabled"
              label="Ativar aviso sobre aniversariantes?"
              options={ENABLED_OPTIONS}
              value={settings.enabled}
              onChange={(value) => patch({ enabled: value })}
            />
          </div>

          <div className={styles.field}>
            <label className={styles.question} htmlFor={TIME_FIELD_ID}>
              Qual o melhor horário para emitir as notificações?
            </label>
            <p className={styles.hint}>
              Lembrando que o horário escolhido para o alerta será baseado no fuso horário da
              empresa.
            </p>
            <p className={styles.hint}>
              Fuso horário atual: <strong className={styles.hintStrong}>{COMPANY_TIMEZONE}</strong>
            </p>
            <div className={styles.timeField}>
              <Select
                id={TIME_FIELD_ID}
                options={TIME_OPTIONS}
                value={settings.time}
                onChange={(value) => patch({ time: value })}
              />
            </div>
          </div>

          <fieldset className={styles.fieldset}>
            <legend className={styles.question}>Quais meios de comunicação deverão ser usados?</legend>
            <div className={styles.optionList}>
              {CHANNEL_FIELDS.map((channel) => (
                <Checkbox
                  key={channel.key}
                  checked={settings.channels[channel.key]}
                  onChange={(checked) => setChannel(channel.key, checked)}
                >
                  {channel.label}
                </Checkbox>
              ))}
            </div>
          </fieldset>

          <div className={styles.toggleRow}>
            {/* Texto fora de <label> de propósito · o Toggle do sml-ui já é um
                label, e aninhar faz o clique ligar e desligar no mesmo evento. */}
            <span className={styles.question}>Destacar as publicações no mural automaticamente?</span>
            <Toggle
              checked={settings.highlightOnWall}
              onChange={(checked) => patch({ highlightOnWall: checked })}
              aria-label="Destacar as publicações no mural automaticamente"
            />
          </div>

          <fieldset className={styles.fieldset}>
            <legend className={styles.question}>
              E quem deve ser avisado sobre os aniversariantes do dia?
            </legend>
            <div className={styles.optionList}>
              {AUDIENCE_OPTIONS.map((option) => (
                <Radio
                  key={option.value}
                  name={AUDIENCE_GROUP}
                  value={option.value}
                  checked={settings.audience === option.value}
                  onChange={() => patch({ audience: option.value })}
                >
                  {option.label}
                </Radio>
              ))}
            </div>
          </fieldset>

          <fieldset className={styles.fieldset}>
            <legend className={styles.sectionTitle}>Tipos de Aniversário</legend>
            <div className={styles.optionList}>
              {ANNIVERSARY_TYPE_FIELDS.map((type) => (
                <Toggle
                  key={type.key}
                  checked={settings.types[type.key]}
                  supportingText={type.label}
                  onChange={(checked) => setAnniversaryType(type.key, checked)}
                />
              ))}
            </div>
          </fieldset>

          <fieldset className={styles.fieldset}>
            <legend className={styles.sectionTitle}>Mensagens Personalizadas</legend>
            <div className={styles.optionList}>
              <Toggle
                checked={settings.customMessages}
                supportingText="Habilitar mensagens personalizadas"
                onChange={(checked) => patch({ customMessages: checked })}
              />
            </div>
          </fieldset>

          <div className={styles.footer}>
            <Button type="submit">Salvar</Button>
            {isSaved && (
              <span className={styles.savedNote} role="status">
                Alterações salvas
              </span>
            )}
          </div>
        </form>
      </InternalContainer>
    </ContentContainer>
  );
}
