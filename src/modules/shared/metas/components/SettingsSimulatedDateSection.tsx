import { CalendarClock, RotateCcw } from 'lucide-react';
import { Button } from '@smartleader/ui';
import { useMetas } from '../../../../hooks/useMetas';
import { formatDateBR } from '../logic/format';
import styles from '../styles/settings.module.css';

interface SettingsSimulatedDateSectionProps {
  isV5: boolean;
  /** Dispara o toast no tab pai a cada mudança de data. */
  onChanged?: (message: string) => void;
}

/**
 * Controle de DATA SIMULADA · auxílio exclusivo do protótipo. No backend a ativação por
 * data (standby → ativo · Cen. 18) e o auto-encerramento de sobreposição após 30 dias
 * (Cen. 19) acontecem sozinhos pela data real (cron/job). Aqui, como o estado é in-memory
 * e reseta no refresh, avançar a data deixa o PO ver essas transições na hora.
 */
export default function SettingsSimulatedDateSection({
  isV5,
  onChanged,
}: SettingsSimulatedDateSectionProps) {
  const { simulatedToday, advanceSimulatedDays, resetSimulatedToday } = useMetas();

  const advance = (days: number) => {
    advanceSimulatedDays(days);
    onChanged?.(`Data simulada avançada em ${days} ${days === 1 ? 'dia' : 'dias'}.`);
  };

  const reset = () => {
    resetSimulatedToday();
    onChanged?.('Data simulada voltou para hoje.');
  };

  return (
    <section className={isV5 ? styles.sectionRowV5Stack : styles.sectionCard}>
      <div className={styles.masterText}>
        <h3 className={styles.masterTitle}>Data simulada (protótipo)</h3>
        <p className={styles.masterHint}>
          Auxílio de protótipo · avance a data para ver o ciclo agendado ativar sozinho na data de
          início e a sobreposição entre ciclos se auto-encerrar depois de 30 dias. No backend isso é
          automático pela data real.
        </p>
      </div>

      <span className={styles.simDateValue}>
        <CalendarClock size={16} strokeWidth={2} aria-hidden="true" />
        {formatDateBR(simulatedToday)}
      </span>

      <div className={styles.simDateActions}>
        <Button variant="secondary" size="md" onClick={() => advance(1)}>
          +1 dia
        </Button>
        <Button variant="secondary" size="md" onClick={() => advance(7)}>
          +7 dias
        </Button>
        <Button variant="secondary" size="md" onClick={() => advance(30)}>
          +30 dias
        </Button>
        <Button
          variant="tertiary"
          size="md"
          iconLeading={<RotateCcw size={16} strokeWidth={2} />}
          onClick={reset}
        >
          Resetar para hoje
        </Button>
      </div>
    </section>
  );
}
