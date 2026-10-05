import {
  Button,
  Checkbox,
  ContentContainer,
  InternalContainer,
  Radio,
  SectionLabel,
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

/* Ids dos rótulos · o SectionLabel é um <div>, então os grupos se nomeiam por
   `aria-labelledby` em vez de <fieldset>/<legend> (div não é conteúdo válido
   dentro de legend). */
const CHANNELS_LABEL = 'birthday-alerts-channels-label';
const AUDIENCE_LABEL = 'birthday-alerts-audience-label';
const TYPES_LABEL = 'birthday-alerts-types-label';
const MESSAGES_LABEL = 'birthday-alerts-messages-label';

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
          <Select
            id="birthday-alerts-enabled"
            label="Ativar aviso sobre aniversariantes?"
            options={ENABLED_OPTIONS}
            value={settings.enabled}
            onChange={(value) => patch({ enabled: value })}
          />

          <div className={styles.timeField}>
            <Select
              id={TIME_FIELD_ID}
              label="Qual o melhor horário para emitir as notificações?"
              hint={`O horário é o do fuso da empresa, hoje ${COMPANY_TIMEZONE}.`}
              options={TIME_OPTIONS}
              value={settings.time}
              onChange={(value) => patch({ time: value })}
            />
          </div>

          <div role="group" aria-labelledby={CHANNELS_LABEL}>
            <SectionLabel
              id={CHANNELS_LABEL}
              size="sm"
              title="Quais meios de comunicação deverão ser usados?"
            />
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
          </div>

          <Toggle
            checked={settings.highlightOnWall}
            label="Destacar as publicações no mural automaticamente"
            onChange={(checked) => patch({ highlightOnWall: checked })}
          />

          <div role="radiogroup" aria-labelledby={AUDIENCE_LABEL}>
            <SectionLabel
              id={AUDIENCE_LABEL}
              size="sm"
              title="E quem deve ser avisado sobre os aniversariantes do dia?"
            />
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
          </div>

          <div role="group" aria-labelledby={TYPES_LABEL}>
            <SectionLabel id={TYPES_LABEL} title="Tipos de Aniversário" />
            <div className={styles.optionList}>
              {ANNIVERSARY_TYPE_FIELDS.map((type) => (
                <Toggle
                  key={type.key}
                  checked={settings.types[type.key]}
                  label={type.label}
                  onChange={(checked) => setAnniversaryType(type.key, checked)}
                />
              ))}
            </div>
          </div>

          <div role="group" aria-labelledby={MESSAGES_LABEL}>
            <SectionLabel id={MESSAGES_LABEL} title="Mensagens Personalizadas" />
            <div className={styles.optionList}>
              <Toggle
                checked={settings.customMessages}
                label="Habilitar mensagens personalizadas"
                onChange={(checked) => patch({ customMessages: checked })}
              />
            </div>
          </div>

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
