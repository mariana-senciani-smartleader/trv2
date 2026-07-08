import { Icon, Tooltip } from '@smartleader/ui';
import type { VisibilityFlags } from '../types';
import { useVisibilityFlags } from '../context/VisibilityFlagsContext';
import { logFlagChange } from '../lib/visibility';
import Toggle from '../components/Toggle';
import styles from './VisibilityFlagsPanel.module.css';

/* Admin is the only persona that can reach this panel · every change is
   attributed to them in the audit stub. */
const ACTOR = 'admin';

const BOOLEAN_FLAG_KEYS = [
  'leaderSeesExternal',
  'leaderOpensExternal',
  'collaboratorModuleEnabled',
  'collaboratorSeesExternal',
  'collaboratorOpensExternal',
] as const;

interface FlagRowProps {
  title: string;
  description: string;
  /** Campos exibidos · mostrados num tooltip no ícone "i" ao lado do título. */
  fieldsHint?: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}

function FlagRow({ title, description, fieldsHint, checked, disabled, onChange }: FlagRowProps) {
  return (
    <div className={`${styles.flagRow} ${disabled ? styles.flagRowDisabled : ''}`}>
      <div className={styles.flagText}>
        <p className={styles.flagTitle}>
          {title}
          {fieldsHint && (
            <span className={styles.flagInfo}>
              <Tooltip text={fieldsHint} side="top" arrow>
                <span
                  className={styles.flagInfoIcon}
                  tabIndex={0}
                  role="img"
                  aria-label={`Campos exibidos: ${fieldsHint}`}
                >
                  <Icon name="info-circle" variant="single" size={14} strokeWidth={1.75} />
                </span>
              </Tooltip>
            </span>
          )}
        </p>
        <p className={styles.flagDescription}>{description}</p>
      </div>
      <Toggle checked={checked} onChange={onChange} label={title} hideLabel disabled={disabled} />
    </div>
  );
}

export default function VisibilityFlagsPanel() {
  const { flags, setFlags } = useVisibilityFlags();

  /* Persist immediately (no Save button) and audit every flag that flipped. */
  function commit(next: VisibilityFlags) {
    for (const key of BOOLEAN_FLAG_KEYS) {
      if (flags[key] !== next[key]) logFlagChange(ACTOR, key, flags[key], next[key]);
    }
    for (const channel of ['phone', 'email'] as const) {
      for (const persona of ['leader', 'collaborator'] as const) {
        const before = flags.contact[channel][persona];
        const after = next.contact[channel][persona];
        if (before !== after) logFlagChange(ACTOR, `contact.${channel}.${persona}`, before, after);
      }
    }
    setFlags(next);
  }

  function update(patch: Partial<VisibilityFlags>) {
    commit({ ...flags, ...patch });
  }

  function updateContact(channel: 'phone' | 'email', persona: 'leader' | 'collaborator', value: boolean) {
    commit({
      ...flags,
      contact: {
        ...flags.contact,
        [channel]: { ...flags.contact[channel], [persona]: value },
      },
    });
  }

  return (
    <div className={styles.panel}>
      <section className={styles.section}>
        <header className={styles.sectionHeader}>
          <Icon name="users-02" variant="duo" size={20} />
          <div>
            <p className={styles.sectionTitle}>Gestores</p>
            <p className={styles.sectionSubtitle}>O que os gestores enxergam além da própria equipe</p>
          </div>
        </header>
        <FlagRow
          title="Gestores visualizam toda a hierarquia"
          description="Os gestores podem consultar o organograma completo da empresa, e não apenas a própria equipe. Quando desligado, cada gestor vê somente as pessoas do seu time."
          checked={flags.leaderSeesExternal}
          onChange={(v) => update({ leaderSeesExternal: v, leaderOpensExternal: v ? flags.leaderOpensExternal : false })}
        />
        <FlagRow
          title="Gestores visualizam dados de perfis de toda a empresa"
          description="Ao abrir o perfil de pessoas de outras equipes, os gestores veem todas as informações. Depende da opção anterior estar ligada."
          fieldsHint="Cargo, nível, área, líder direto, unidade, diretoria, regional, célula, turno, co-líderes, data de admissão, matrícula e campos personalizados."
          checked={flags.leaderOpensExternal}
          disabled={!flags.leaderSeesExternal}
          onChange={(v) => update({ leaderOpensExternal: v })}
        />
      </section>

      <section className={styles.section}>
        <header className={styles.sectionHeader}>
          <Icon name="user-01" variant="duo" size={20} />
          <div>
            <p className={styles.sectionTitle}>Colaboradores</p>
            <p className={styles.sectionSubtitle}>O acesso dos colaboradores ao organograma e às informações</p>
          </div>
        </header>
        <FlagRow
          title="Acesso ao organograma"
          description="Disponibiliza o organograma para os colaboradores. Quando desligado, o organograma não aparece no menu deles."
          checked={flags.collaboratorModuleEnabled}
          onChange={(v) =>
            update({
              collaboratorModuleEnabled: v,
              collaboratorSeesExternal: v ? flags.collaboratorSeesExternal : false,
              collaboratorOpensExternal: v ? flags.collaboratorOpensExternal : false,
            })
          }
        />
        <FlagRow
          title="Colaboradores visualizam toda a hierarquia"
          description="Os colaboradores podem consultar o organograma completo da empresa, e não apenas a própria equipe (colegas e gestor direto). Depende do acesso ao organograma estar ligado."
          checked={flags.collaboratorSeesExternal}
          disabled={!flags.collaboratorModuleEnabled}
          onChange={(v) => update({ collaboratorSeesExternal: v, collaboratorOpensExternal: v ? flags.collaboratorOpensExternal : false })}
        />
        <FlagRow
          title="Colaboradores visualizam dados de perfis de toda a empresa"
          description="Ao abrir o perfil de pessoas de outras equipes, os colaboradores veem as informações básicas. Depende da opção anterior estar ligada."
          fieldsHint="Cargo, nível, área e líder direto."
          checked={flags.collaboratorOpensExternal}
          disabled={!flags.collaboratorSeesExternal}
          onChange={(v) => update({ collaboratorOpensExternal: v })}
        />
      </section>

      <section className={styles.section}>
        <header className={styles.sectionHeader}>
          <Icon name="phone" variant="duo" size={20} />
          <div>
            <p className={styles.sectionTitle}>Dados de contato</p>
            <p className={styles.sectionSubtitle}>Defina quem pode ver o telefone e o e-mail das pessoas</p>
          </div>
        </header>

        <div className={styles.contactGrid}>
          <div className={styles.contactHead} aria-hidden="true" />
          <span className={styles.contactPersona}>Gestor</span>
          <span className={styles.contactPersona}>Colaborador</span>

          <span className={styles.contactChannel}>
            <Icon name="phone" variant="single" size={16} strokeWidth={1.75} /> Telefone
          </span>
          <Toggle
            checked={flags.contact.phone.leader}
            onChange={(v) => updateContact('phone', 'leader', v)}
            label="Telefone para Gestor"
            hideLabel
          />
          <Toggle
            checked={flags.contact.phone.collaborator}
            onChange={(v) => updateContact('phone', 'collaborator', v)}
            label="Telefone para Colaborador"
            hideLabel
          />

          <span className={styles.contactChannel}>
            <Icon name="mail-01" variant="single" size={16} strokeWidth={1.75} /> E-mail
          </span>
          <Toggle
            checked={flags.contact.email.leader}
            onChange={(v) => updateContact('email', 'leader', v)}
            label="E-mail para Gestor"
            hideLabel
          />
          <Toggle
            checked={flags.contact.email.collaborator}
            onChange={(v) => updateContact('email', 'collaborator', v)}
            label="E-mail para Colaborador"
            hideLabel
          />
        </div>

        <p className={styles.adminNote}>
          <Icon name="info-circle" variant="single" size={14} strokeWidth={1.75} />
          O administrador sempre vê e-mail e telefone, independentemente destas configurações.
        </p>
      </section>
    </div>
  );
}
