import { Icon, useSia } from '@smartleader/ui';
import { useRecrutamentoNav } from '../../hooks/useRecrutamentoNav';
import styles from './SiaVagaActions.module.css';

/**
 * Fileira de 3 botões de entrada no welcome da SIA (Figma 107-2504 · node
 * 108:2039). Injetada via prop `welcomeActions` do `SiaProvider`, renderiza
 * logo abaixo do input da SIA.
 *
 * Fase 2 · só "Criar vaga de forma manual" tem ação (fecha a SIA e abre o
 * fluxo manual). "Criar vaga do zero" e "Modelos prontos" são inertes por
 * enquanto · a jornada de criação de vaga com IA será detalhada depois.
 */
export function SiaVagaActions() {
  const sia = useSia();
  const { goToCreate } = useRecrutamentoNav();

  function handleManual() {
    sia.close();
    goToCreate();
  }

  return (
    <div className={styles.row}>
      <button type="button" className={styles.btn} data-tone="ai">
        <span className={styles.aiIcon}>
          <Icon name="stars-02" size={20} />
        </span>
        <span>Criar vaga do zero</span>
      </button>

      <button type="button" className={styles.btn}>
        <Icon name="file-06" size={20} />
        <span>Modelos prontos</span>
      </button>

      <button type="button" className={styles.btn} onClick={handleManual}>
        <Icon name="plus" size={20} />
        <span>Criar vaga de forma manual</span>
      </button>
    </div>
  );
}
