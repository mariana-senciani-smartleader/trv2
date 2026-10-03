import { Toggle } from '@smartleader/ui';
import styles from '../styles/settings.module.css';

interface SettingsOrgStatusSectionProps {
  isV5: boolean;
  /** Rascunho · a aba só grava no contexto quando o rodapé Salvar é acionado. */
  value: boolean;
  onChange: (next: boolean) => void;
}

/**
 * Config global (Admin · Configurações) da visibilidade do card "Status de KRs
 * Organizacionais atualizados" na Overview.
 *
 * O card mede a disciplina de check-in dos OKRs da organização · resultado de ação
 * de C-level e diretoria. Nem toda empresa quer esse número aberto, então a
 * transparência vira escolha em vez de padrão do produto.
 *
 * Desligado, o card fica **só para o Admin** · o Líder perde junto com o Colaborador
 * (decisão do PO, 19/08/2026). Antes o toggle só governava o Colaborador, o que
 * deixava o dado circulando numa camada que não responde por ele. Restrito quer dizer
 * restrito a quem configura, e Admin é o único perfil que configura.
 *
 * Grava no **Salvar** do rodapé da aba, como todas as outras · o componente é
 * controlado e não conhece o contexto.
 */
export default function SettingsOrgStatusSection({
  isV5,
  value,
  onChange,
}: SettingsOrgStatusSectionProps) {
  const orgStatusVisibleToCollaborator = value;
  const setOrgStatusVisibleToCollaborator = onChange;

  return (
    <section className={isV5 ? styles.settingRow : styles.sectionCard}>
      {isV5 && (
        <span className={styles.settingRowControl}>
          <Toggle
            checked={orgStatusVisibleToCollaborator}
            onChange={setOrgStatusVisibleToCollaborator}
            aria-label="Mostrar o status de KRs organizacionais a todos os perfis"
          />
        </span>
      )}
      <div className={styles.masterTextBlock}>
        <div className={styles.masterText}>
          <h3 className={styles.masterTitle}>
            Mostrar Status de KRs Organizacionais a todos os perfis
          </h3>
          <p className={styles.masterHint}>
            Exibe o card "Status de KRs Organizacionais atualizados" na Overview de
            Colaborador e Líder. Desativado, ele fica visível somente para o Admin · o
            gráfico por time passa a mostrar um time a mais por página e a Saúde do
            Ciclo ocupa a altura que sobra.
          </p>
        </div>
      </div>
      {!isV5 && (
        <Toggle
          checked={orgStatusVisibleToCollaborator}
          onChange={setOrgStatusVisibleToCollaborator}
          aria-label="Mostrar o status de KRs organizacionais a todos os perfis"
        />
      )}
    </section>
  );
}
