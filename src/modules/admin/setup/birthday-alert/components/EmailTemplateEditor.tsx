import { useRef } from 'react';
import { Input, SiaTextEditor, type SiaTextEditorHandle, type SiaVariable } from '@smartleader/ui';
import { VariableChips } from './VariableChips';
import styles from './EmailTemplateEditor.module.css';

export interface EmailTemplateEditorProps {
  /** Identifica o tipo ativo · usado nos ids dos campos e no aria-label. */
  typeKey: string;
  typeLabel: string;
  subject: string;
  body: string;
  variables: readonly SiaVariable[];
  onSubjectChange: (subject: string) => void;
  onBodyChange: (body: string) => void;
}

/**
 * Coluna de edição da aba E-mail · assunto, chips de variável e o editor da SIA.
 *
 * O editor é **não-controlado** (`defaultValue` + `key` no consumidor): assim
 * cada tipo tem histórico de undo próprio e a reconciliação por tecla do modo
 * controlado nunca roda. O preview acompanha pelo `onChange`.
 */
export function EmailTemplateEditor({
  typeKey,
  typeLabel,
  subject,
  body,
  variables,
  onSubjectChange,
  onBodyChange,
}: EmailTemplateEditorProps) {
  const editorRef = useRef<SiaTextEditorHandle>(null);

  return (
    <div className={styles.editor}>
      <Input
        id={`birthday-alerts-subject-${typeKey}`}
        name={`birthday-alerts-subject-${typeKey}`}
        label="Assunto"
        hint="Use variáveis para personalizar o assunto de cada pessoa."
        value={subject}
        onChange={(event) => onSubjectChange(event.target.value)}
        placeholder="Assunto do e-mail"
      />

      <VariableChips
        variables={variables}
        onInsert={(key) => editorRef.current?.insertVariable(key)}
      />

      <SiaTextEditor
        ref={editorRef}
        defaultValue={body}
        format="html"
        variables={variables}
        placeholder="Escreva a mensagem · digite { para inserir uma variável"
        aria-label={`Corpo do e-mail · ${typeLabel}`}
        onChange={(value) => {
          /* A assinatura é `string | JSONContent` mesmo com format="html". */
          if (typeof value === 'string') onBodyChange(value);
        }}
      />
    </div>
  );
}
