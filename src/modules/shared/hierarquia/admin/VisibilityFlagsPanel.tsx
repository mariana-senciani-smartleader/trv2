import { Icon } from '@smartleader/ui';
import type { VisibilityFlags } from '../types';
import { useVisibilityFlags } from '../context/VisibilityFlagsContext';
import Toggle from '../components/Toggle';
import styles from './VisibilityFlagsPanel.module.css';

interface FlagRowProps {
  title: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}

function FlagRow({ title, description, checked, disabled, onChange }: FlagRowProps) {
  return (
    <div className={`${styles.flagRow} ${disabled ? styles.flagRowDisabled : ''}`}>
      <div className={styles.flagText}>
        <p className={styles.flagTitle}>{title}</p>
        <p className={styles.flagDescription}>{description}</p>
      </div>
      <Toggle checked={checked} onChange={onChange} label={title} hideLabel disabled={disabled} />
    </div>
  );
}

export default function VisibilityFlagsPanel() {
  const { flags, setFlags } = useVisibilityFlags();

  function update(patch: Partial<VisibilityFlags>) {
    setFlags({ ...flags, ...patch });
  }

  function updateContact(channel: 'phone' | 'email', persona: 'leader' | 'collaborator', value: boolean) {
    setFlags({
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
            <p className={styles.sectionTitle}>Gestor</p>
            <p className={styles.sectionSubtitle}>Visibilidade de nós fora do escopo do líder</p>
          </div>
        </header>
        <FlagRow
          title="Visualizar nós externos (Flag 1)"
          description="Mostra na árvore pessoas fora do time do gestor. Desligado, nós externos não são renderizados."
          checked={flags.leaderSeesExternal}
          onChange={(v) => update({ leaderSeesExternal: v, leaderOpensExternal: v ? flags.leaderOpensExternal : false })}
        />
        <FlagRow
          title="Abrir nós externos (Flag 2)"
          description="Permite abrir o modal de nós externos com Lotes 1+2+3, igual ao time do gestor. Requer a Flag 1."
          checked={flags.leaderOpensExternal}
          disabled={!flags.leaderSeesExternal}
          onChange={(v) => update({ leaderOpensExternal: v })}
        />
      </section>

      <section className={styles.section}>
        <header className={styles.sectionHeader}>
          <Icon name="user-01" variant="duo" size={20} />
          <div>
            <p className={styles.sectionTitle}>Colaborador</p>
            <p className={styles.sectionSubtitle}>Acesso do colaborador ao organograma</p>
          </div>
        </header>
        <FlagRow
          title="Módulo de hierarquia ativo"
          description="Libera o acesso do colaborador à tela de hierarquia. Padrão desligado."
          checked={flags.collaboratorModuleEnabled}
          onChange={(v) => update({ collaboratorModuleEnabled: v, collaboratorSeesExternal: v ? flags.collaboratorSeesExternal : false })}
        />
        <FlagRow
          title="Ver nós externos via expansão"
          description="Permite expandir e visualizar nós fora do escopo (sem torná-los clicáveis)."
          checked={flags.collaboratorSeesExternal}
          disabled={!flags.collaboratorModuleEnabled}
          onChange={(v) => update({ collaboratorSeesExternal: v })}
        />
      </section>

      <section className={styles.section}>
        <header className={styles.sectionHeader}>
          <Icon name="phone" variant="duo" size={20} />
          <div>
            <p className={styles.sectionTitle}>Dados de contato</p>
            <p className={styles.sectionSubtitle}>Controle granular por canal e persona</p>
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
          O Admin sempre visualiza e-mail e telefone, independentemente destas configurações.
        </p>
      </section>
    </div>
  );
}
