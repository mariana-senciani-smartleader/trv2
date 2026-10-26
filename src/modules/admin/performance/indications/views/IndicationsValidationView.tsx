import { Navigate, useNavigate, useParams } from 'react-router';
import { Button, ContentContainer, Icon, ModuleHeader } from '@smartleader/ui';
import { ToastProvider } from '../../../../collaborator/pdi/components/Toast/ToastProvider';
import { EVALUATIONS } from '../../data/evaluations';
import { evaluationsTabPath } from '../../paths';
import { todayIso } from '../../rules/dashboard';
import { IndicationsHistory } from '../../../../shared/indications/components/IndicationsHistory';
import { ADMIN_NAME, ME_ID, findPerson } from '../../../../shared/indications/data/people';
import { useIndications } from '../../../../shared/indications/data/store';
import { validationWindow, type Validator } from '../../../../shared/indications/rules/indications';
import { useToast } from '../../../../collaborator/pdi/hooks/useToast';
import styles from './validation.module.css';

/**
 * "Validação das Indicações" · na produção é um drawer de tela cheia
 * (`ValidateIndicationModal.vue`); aqui vira página da avaliação, com o
 * histórico completo do card 86abjq1m4. Mesma página para admin (todas as
 * pessoas que indicaram) e líder (só os liderados diretos).
 */
function ValidationContent({ viewer }: { viewer: 'admin' | 'leader' }) {
  const { evaluationId = '' } = useParams();
  const navigate = useNavigate();
  const data = useIndications(evaluationId);
  const toast = useToast();

  const evaluation = EVALUATIONS.find((item) => item.id === evaluationId);
  const backPath = evaluationsTabPath('cycle');
  /* "Apenas Administradores" tira o acesso do líder. */
  if (!evaluation || !data || (viewer === 'leader' && data.config.validatedBy === 'admins')) {
    return <Navigate to={backPath} replace />;
  }

  const validator: Validator =
    viewer === 'admin' ? { kind: 'admin', name: ADMIN_NAME } : { kind: 'leader', id: ME_ID, name: findPerson(ME_ID)?.name ?? '' };

  return (
    <>
      <ModuleHeader
        leading={
          <Button
            variant="link-gray"
            size="sm"
            underline="hover"
            iconLeading={<Icon name="arrow-left" size={16} />}
            onClick={() => navigate(backPath)}
          >
            Voltar para a Lista de Avaliações
          </Button>
        }
        title="Validação das Indicações"
        subtitle={evaluation.name}
      />

      <div className={styles.validationBody}>
        <ContentContainer>
          <IndicationsHistory
            data={data}
            validator={validator}
            period={validationWindow(data.config, todayIso(new Date()))}
            evaluationActive={evaluation.active}
            toast={toast}
          />
        </ContentContainer>
      </div>
    </>
  );
}

export default function IndicationsValidationView({ viewer = 'admin' }: { viewer?: 'admin' | 'leader' }) {
  return (
    <ToastProvider>
      <ValidationContent viewer={viewer} />
    </ToastProvider>
  );
}
