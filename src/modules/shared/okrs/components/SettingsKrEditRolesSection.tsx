import type { KrEditRole } from '../logic/visibility';
import KrEditRolesSelect from './KrEditRolesSelect';
import styles from '../styles/settings.module.css';

interface SettingsKrEditRolesSectionProps {
  /** Rascunho · a aba só grava no contexto quando o rodapé Salvar é acionado. */
  value: KrEditRole[];
  onChange: (next: KrEditRole[]) => void;
}

/**
 * Config global "Quem pode editar KR" (Admin · Configurações). Seletor dos papéis
 * autorizados a editar KRs/sub-KRs · Administrador é fixo (sempre editor), Gestor e
 * Colaborador são opcionais. Quem o Admin remove daqui perde o item "Editar" no menu
 * do KR e o controle "Bloquear edição" nos modais · passa a só visualizar.
 *
 * Grava no **Salvar** do rodapé da aba · o componente é controlado e não conhece o
 * contexto.
 */
export default function SettingsKrEditRolesSection({
  value,
  onChange,
}: SettingsKrEditRolesSectionProps) {
  const krEditRoles = value;
  const setKrEditRoles = onChange;

  return (
    <section className={styles.settingRowStack}>
      <div className={styles.masterText}>
        <h3 className={styles.masterTitle}>Quem pode editar KRs</h3>
        <p className={styles.masterHint}>
          Perfis autorizados a editar KRs e sub-KRs. Quem <strong>não</strong> estiver
          listado pode somente visualizar e realizar check-in. O Administrador da conta
          é sempre editor e não aparece na lista.
        </p>
      </div>

      <div className={styles.hiddenControls}>
        <KrEditRolesSelect value={krEditRoles} onChange={setKrEditRoles} />
      </div>
    </section>
  );
}
