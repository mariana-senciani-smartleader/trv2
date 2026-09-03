import { useMemo, useState } from 'react';
import { Button, SubHeader } from '@smartleader/ui';
import { EmailPreview, VariableText, prepareEmailHtml } from '../../../../components/shared/EmailPreview';
import { ANNIVERSARY_TYPE_FIELDS, type AnniversaryTypeKey } from '../data/settings';
import { EMAIL_HEADINGS, EMAIL_VARIABLES } from '../data/email-messages';
import { EmailTemplateEditor } from '../components/EmailTemplateEditor';
import type { BirthdayAlertsForm } from '../hooks/useBirthdayAlertsSettings';
import styles from './BirthdayAlertsEmailView.module.css';

export interface BirthdayAlertsEmailViewProps {
  form: BirthdayAlertsForm;
}

/** Aba E-mail · uma mensagem por tipo de aniversário, com preview ao lado. */
export default function BirthdayAlertsEmailView({ form }: BirthdayAlertsEmailViewProps) {
  const { messages, isSaved, patchMessage, markSaved } = form;
  const [activeType, setActiveType] = useState<AnniversaryTypeKey>('birthday');

  const activeField =
    ANNIVERSARY_TYPE_FIELDS.find((type) => type.key === activeType) ?? ANNIVERSARY_TYPE_FIELDS[0];
  const message = messages[activeType];
  const heading = EMAIL_HEADINGS[activeType];

  const preview = useMemo(() => prepareEmailHtml(message.body), [message.body]);

  return (
    <form
      className={styles.page}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        markSaved();
      }}
    >
      {/* O SubHeader é o container: o painel dele já traz superfície, borda,
          radius, padding e shadow · aninhar num ContentContainer daria card
          dentro de card. A row de abas é transparente de propósito (o fundo da
          página aparece atrás), que é o contraste do padrão. */}
      <SubHeader
        variant="tabs"
        tabs={ANNIVERSARY_TYPE_FIELDS.map((type) => ({
          label: type.label,
          active: type.key === activeType,
        }))}
        /* onTabClick devolve o label · as labels de ANNIVERSARY_TYPE_FIELDS são
           únicas, então dá pra voltar pra chave por elas. */
        onTabClick={(label) => {
          const next = ANNIVERSARY_TYPE_FIELDS.find((type) => type.label === label);
          if (next) setActiveType(next.key);
        }}
      >
        <div className={styles.panelBody}>
          {/* Título do painel · a aba já diz o tipo, então aqui vale o que ela
              não conta: o que se edita e quando o e-mail dispara. */}
          <header className={styles.heading}>
            <h2 className={styles.headingTitle}>{heading.title}</h2>
            <p className={styles.headingDescription}>{heading.description}</p>
          </header>

          <div className={styles.twoColumn}>
            <div className={styles.editorCol}>
              <EmailTemplateEditor
                /* key por tipo · remonta o editor, então cada mensagem tem o
                   próprio histórico de undo e o defaultValue é re-semeado. */
                key={activeType}
                typeKey={activeType}
                typeLabel={activeField.label}
                subject={message.subject}
                body={message.body}
                variables={EMAIL_VARIABLES[activeType]}
                onSubjectChange={(subject) => patchMessage(activeType, { subject })}
                onBodyChange={(body) => patchMessage(activeType, { body })}
              />
            </div>

            <div className={styles.previewCol}>
              <span className={styles.previewLabel}>Preview</span>
              <EmailPreview
                subject={
                  message.subject.trim() ? <VariableText text={message.subject} /> : 'Sem assunto'
                }
                bodyHtml={preview.isEmpty ? undefined : preview.html}
                bodyFallback="O corpo do e-mail aparece aqui conforme você escreve."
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
        </div>
      </SubHeader>
    </form>
  );
}
