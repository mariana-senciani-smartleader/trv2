import { useMetas } from '../../../../hooks/useMetas';
import KrEditRolesSelect from './KrEditRolesSelect';
import styles from '../styles/settings.module.css';

interface SettingsKrEditRolesSectionProps {
  isV5: boolean;
}

/**
 * Config global "Quem pode editar KR" (Admin · Configurações). Seletor dos papéis
 * autorizados a editar KRs/sub-KRs · Administrador é fixo (sempre editor), Gestor e
 * Colaborador são opcionais. Quem o Admin remove daqui perde o item "Editar" no menu
 * do KR e o controle "Bloquear edição" nos modais · passa a só visualizar. Efeito
 * imediato (a aba de Configurações já é exclusiva do Admin).
 */
export default function SettingsKrEditRolesSection({ isV5 }: SettingsKrEditRolesSectionProps) {
  const { krEditRoles, setKrEditRoles } = useMetas();

  return (
    <section className={isV5 ? styles.sectionRowV5Stack : styles.sectionCard}>
      <div className={styles.masterText}>
        <h3 className={styles.masterTitle}>Quem pode editar KRs</h3>
        <p className={styles.masterHint}>
          Perfis autorizados a editar KRs e sub-KRs. Quem <strong>não</strong> estiver
          listado pode somente visualizar e realizar check-in.
        </p>
      </div>

      <div className={styles.hiddenControls}>
        <KrEditRolesSelect value={krEditRoles} onChange={setKrEditRoles} />
      </div>
    </section>
  );
}
