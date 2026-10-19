import { useState, type MouseEvent } from 'react';
import { useNavigate } from 'react-router';
import { Badge, Button, Icon, Tooltip } from '@smartleader/ui';
import { useToast } from '../../../../collaborator/pdi/hooks/useToast';
import { evaluationIndicationsPath } from '../../paths';
import { todayIso } from '../../rules/dashboard';
import { ME_ID, PEOPLE } from '../data/people';
import { useIndications } from '../data/store';
import { indicationCell, indicationEnabled, leaderValidationCount, preIndicationRoute } from '../rules/indications';
import { IndicationsModal } from './IndicationsModal';
import { PreIndicationsModal } from './PreIndicationsModal';
import styles from './indications.module.css';

interface IndicationCellProps {
  evaluationId: string;
  isLeader: boolean;
}

/**
 * Coluna "Indicação" da lista do avaliador (`FormalEvaluationView.vue`) · badge
 * de validação do líder, botão "Indicar Avaliadores" ou "- - -". A linha
 * inteira abre a avaliação, então os cliques daqui param na célula.
 */
export function IndicationCell({ evaluationId, isLeader }: IndicationCellProps) {
  const navigate = useNavigate();
  const toast = useToast();
  const data = useIndications(evaluationId);
  const [open, setOpen] = useState<'indicate' | 'choose' | null>(null);
  const today = todayIso(new Date());

  const cell = data ? indicationCell(data, ME_ID, isLeader, PEOPLE, today) : { kind: 'none' as const };
  const validate = () => navigate(evaluationIndicationsPath(evaluationId));

  function handleBadge(event: MouseEvent) {
    event.stopPropagation();
    if (!data) return;
    const route = preIndicationRoute(data, ME_ID, today);
    if (route === 'out-of-period') {
      toast.show({ message: 'Ops! Não estamos dentro do período de indicação e validação desta avaliação.', variant: 'error' });
      return;
    }
    if (route === 'validate') validate();
    else setOpen(route);
  }

  return (
    <span className={styles.cell} onClick={(event) => event.stopPropagation()}>
      {cell.kind === 'validate' && (
        <Tooltip text="Validar indicações">
          <button type="button" className={styles.cellBadge} aria-label="Validar indicações" onClick={handleBadge}>
            <Icon name="target-04" size={20} />
            <Badge size="sm" color="warning">
              {String(cell.count).padStart(2, '0')}
            </Badge>
          </button>
        </Tooltip>
      )}
      {cell.kind === 'indicate' && (
        <Button
          variant="secondary"
          size="sm"
          onClick={(event) => {
            event.stopPropagation();
            setOpen('indicate');
          }}
        >
          Indicar Avaliadores
        </Button>
      )}
      {cell.kind === 'none' && <span className={styles.cellEmpty}>- - -</span>}

      {open === 'indicate' && (
        <IndicationsModal evaluationId={evaluationId} me={ME_ID} today={today} onClose={() => setOpen(null)} />
      )}
      {open === 'choose' && data && (
        <PreIndicationsModal
          canIndicate={indicationEnabled(data, ME_ID)}
          validationCount={leaderValidationCount(data, ME_ID, PEOPLE)}
          onIndicate={() => setOpen('indicate')}
          onValidate={validate}
          onClose={() => setOpen(null)}
        />
      )}
    </span>
  );
}
