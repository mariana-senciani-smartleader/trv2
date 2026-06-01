import { Plus, X } from 'lucide-react';
import type { ItemConfig } from '../../../../shared/onboarding/types';
import type {
  AuthMethod,
  SignatureDocumentSlot,
  SignatureItemConfig,
  SignatureRole,
  SignatureSignerSlot,
} from '../../../../shared/onboarding/signature/config';
import editorStyles from '../ItemEditorModal.module.css';
import listStyles from './ConfigEditor.module.css';
import styles from './SignatureConfigEditor.module.css';

interface SignatureConfigEditorProps {
  config: ItemConfig | undefined;
  onChange: (config: ItemConfig) => void;
}

const DOCUMENT_TYPES: ReadonlyArray<{ value: string; label: string }> = [
  { value: '', label: 'Qualquer documento' },
  { value: 'contrato', label: 'Contrato de trabalho' },
  { value: 'termo-lgpd', label: 'Termo LGPD' },
  { value: 'nda', label: 'NDA · confidencialidade' },
  { value: 'codigo-conduta', label: 'Código de conduta' },
  { value: 'aditivo', label: 'Aditivo contratual' },
  { value: 'outro', label: 'Outro · descrever no rótulo' },
];

const ROLE_OPTIONS: ReadonlyArray<{ value: SignatureRole; label: string }> = [
  { value: 'propria', label: 'Própria · o colaborador' },
  { value: 'representante-legal', label: 'Representante legal' },
  { value: 'testemunha', label: 'Testemunha' },
  { value: 'aprovador', label: 'Aprovador' },
];

const AUTH_OPTIONS: ReadonlyArray<{ value: AuthMethod; label: string }> = [
  { value: 'email', label: 'E-mail' },
  { value: 'sms', label: 'SMS' },
  { value: 'cpf', label: 'CPF' },
];

/* Type guard · estreita sem `as` (invariante 6). Necessário porque o arm
   aberto `{ kind: string }` de ItemConfig impede o narrowing automático. */
function isSignatureConfig(
  config: ItemConfig | undefined,
): config is SignatureItemConfig {
  return !!config && config.kind === 'digital-signature';
}

function genId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

const EMPTY: SignatureItemConfig = {
  kind: 'digital-signature',
  documents: [],
  signers: [],
  orderedSigning: true,
  legalClause: '',
};

export function SignatureConfigEditor({
  config,
  onChange,
}: SignatureConfigEditorProps) {
  /* Item oficial é semeado sem config · cai no EMPTY e o admin popula. */
  const current = isSignatureConfig(config) ? config : EMPTY;

  function update(patch: Partial<SignatureItemConfig>) {
    onChange({ ...current, ...patch });
  }

  /* ── Documentos ─────────────────────────────────────────── */
  function addDoc() {
    update({
      documents: [
        ...current.documents,
        { id: genId('doc'), label: '', documentType: '', required: true },
      ],
    });
  }

  function removeDoc(id: string) {
    update({ documents: current.documents.filter((d) => d.id !== id) });
  }

  function patchDoc(id: string, patch: Partial<SignatureDocumentSlot>) {
    update({
      documents: current.documents.map((d) =>
        d.id === id ? { ...d, ...patch } : d,
      ),
    });
  }

  /* ── Signatários ────────────────────────────────────────── */
  function addSigner() {
    update({
      signers: [
        ...current.signers,
        { id: genId('sig'), role: 'propria', label: '', authMethods: ['email'] },
      ],
    });
  }

  function removeSigner(id: string) {
    update({ signers: current.signers.filter((s) => s.id !== id) });
  }

  function patchSigner(id: string, patch: Partial<SignatureSignerSlot>) {
    update({
      signers: current.signers.map((s) =>
        s.id === id ? { ...s, ...patch } : s,
      ),
    });
  }

  function toggleAuth(signerId: string, method: AuthMethod) {
    update({
      signers: current.signers.map((s) => {
        if (s.id !== signerId) return s;
        const has = s.authMethods.includes(method);
        /* Nunca deixar vazio · ao menos um método de autenticação. */
        if (has && s.authMethods.length === 1) return s;
        const authMethods = has
          ? s.authMethods.filter((m) => m !== method)
          : [...s.authMethods, method];
        return { ...s, authMethods };
      }),
    });
  }

  return (
    <div className={styles.editor}>
      {/* ── Documentos do envelope ───────────────────────────── */}
      <div className={editorStyles.row}>
        <span className={editorStyles.label}>Documentos do envelope</span>
        <div className={listStyles.list}>
          {current.documents.map((doc, idx) => (
            <div key={doc.id} className={listStyles.itemRow}>
              <span className={listStyles.index}>{idx + 1}</span>
              <div className={styles.fields}>
                <input
                  type="text"
                  className={editorStyles.input}
                  placeholder="Rótulo · ex Contrato de trabalho"
                  value={doc.label}
                  onChange={(e) => patchDoc(doc.id, { label: e.target.value })}
                />
                <div className={styles.docRow}>
                  <select
                    className={editorStyles.input}
                    value={doc.documentType}
                    onChange={(e) =>
                      patchDoc(doc.id, { documentType: e.target.value })
                    }
                  >
                    {DOCUMENT_TYPES.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <label className={styles.chip}>
                    <input
                      type="checkbox"
                      checked={doc.required}
                      onChange={(e) =>
                        patchDoc(doc.id, { required: e.target.checked })
                      }
                    />
                    Obrigatório
                  </label>
                </div>
              </div>
              <button
                type="button"
                className={listStyles.removeBtn}
                onClick={() => removeDoc(doc.id)}
                aria-label={`Remover documento ${idx + 1}`}
              >
                <X size={14} strokeWidth={2.4} />
              </button>
            </div>
          ))}
        </div>
        <button type="button" className={listStyles.addBtn} onClick={addDoc}>
          <Plus size={14} strokeWidth={2.4} />
          Adicionar documento
        </button>
      </div>

      {/* ── Signatários ──────────────────────────────────────── */}
      <div className={editorStyles.row}>
        <span className={editorStyles.label}>Signatários</span>
        <div className={listStyles.list}>
          {current.signers.map((signer, idx) => (
            <div key={signer.id} className={listStyles.itemRow}>
              <span className={listStyles.index}>{idx + 1}</span>
              <div className={styles.fields}>
                <input
                  type="text"
                  className={editorStyles.input}
                  placeholder="Rótulo · ex Colaborador, Gestor aprovador"
                  value={signer.label}
                  onChange={(e) =>
                    patchSigner(signer.id, { label: e.target.value })
                  }
                />
                <select
                  className={editorStyles.input}
                  value={signer.role}
                  onChange={(e) =>
                    patchSigner(signer.id, {
                      role: e.target.value as SignatureRole,
                    })
                  }
                >
                  {ROLE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <div className={styles.authBlock}>
                  <span className={styles.authLabel}>Autenticação</span>
                  <div className={styles.authChips}>
                    {AUTH_OPTIONS.map((opt) => (
                      <label key={opt.value} className={styles.chip}>
                        <input
                          type="checkbox"
                          checked={signer.authMethods.includes(opt.value)}
                          onChange={() => toggleAuth(signer.id, opt.value)}
                        />
                        {opt.label}
                      </label>
                    ))}
                  </div>
                </div>
              </div>
              <button
                type="button"
                className={listStyles.removeBtn}
                onClick={() => removeSigner(signer.id)}
                aria-label={`Remover signatário ${idx + 1}`}
              >
                <X size={14} strokeWidth={2.4} />
              </button>
            </div>
          ))}
        </div>
        <button type="button" className={listStyles.addBtn} onClick={addSigner}>
          <Plus size={14} strokeWidth={2.4} />
          Adicionar signatário
        </button>
      </div>

      {/* ── Ordem + expiração ────────────────────────────────── */}
      <div className={styles.inlineControls}>
        <label className={styles.chip}>
          <input
            type="checkbox"
            checked={current.orderedSigning}
            onChange={(e) => update({ orderedSigning: e.target.checked })}
          />
          Assinatura em ordem sequencial
        </label>
        <label className={styles.expiry}>
          <span className={editorStyles.label}>Expira em</span>
          <input
            type="number"
            min={1}
            className={`${editorStyles.input} ${styles.expiryInput}`}
            placeholder="dias"
            value={current.expiryDays ?? ''}
            onChange={(e) => {
              const raw = e.target.value;
              const num = raw === '' ? undefined : Number(raw);
              update({ expiryDays: num && num > 0 ? num : undefined });
            }}
          />
          <span className={editorStyles.hint}>dias · vazio = sem expiração</span>
        </label>
      </div>

      {/* ── Cláusula legal ───────────────────────────────────── */}
      <label className={editorStyles.row}>
        <span className={editorStyles.label}>Cláusula legal do aceite</span>
        <textarea
          className={editorStyles.textarea}
          rows={3}
          value={current.legalClause}
          placeholder="Texto da cláusula de validade da assinatura eletrônica"
          onChange={(e) => update({ legalClause: e.target.value })}
        />
        <span className={editorStyles.hint}>
          Exibida ao colaborador antes de assinar · base MP 2.200-2/2001.
        </span>
      </label>
    </div>
  );
}
