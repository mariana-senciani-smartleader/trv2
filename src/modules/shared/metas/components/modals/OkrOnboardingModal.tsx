import { useState, type ReactNode } from 'react';
import {
  Sparkles,
  CalendarRange,
  Building2,
  ListTree,
  Archive,
  Trash2,
  Rocket,
  ArrowRight,
  ArrowLeft,
  type LucideIcon,
} from 'lucide-react';
import { Button, Modal } from '@smartleader/ui';
import styles from '../../styles/okr-onboarding.module.css';

type OnboardingProfile = 'admin' | 'leader' | 'collaborator';

interface OkrOnboardingModalProps {
  open: boolean;
  /** Perfil efetivo (define o CTA final · caminho mais rápido pra valor). */
  profile: OnboardingProfile;
  /** Fechar sem agir (X, Esc, clicar fora, Pular). Marca como visto. */
  onClose: () => void;
  /** CTA final · leva o usuário à ação de valor (aba OKR). Marca como visto. */
  onComplete: () => void;
}

interface OnboardingStep {
  id: string;
  title: string;
  icon: LucideIcon;
  body: ReactNode;
}

/** CTA final por perfil · mesmo conteúdo conceitual pra todos, só o caminho muda. */
const FINAL_CTA: Record<OnboardingProfile, { lead: string; cta: string }> = {
  admin: {
    lead: 'Crie o primeiro ciclo e convide os times a definir seus OKRs.',
    cta: 'Criar primeiro ciclo',
  },
  leader: {
    lead: 'Defina o OKR do seu time e quebre em KRs mensuráveis.',
    cta: 'Criar meu OKR',
  },
  collaborator: {
    lead: 'Crie ou atualize o KR pelo qual você é responsável.',
    cta: 'Criar / atualizar meu KR',
  },
};

function buildSteps(profile: OnboardingProfile): OnboardingStep[] {
  return [
    {
      id: 'welcome',
      title: 'Bem-vindo ao OKR',
      icon: Sparkles,
      body: (
        <>
          <p className={styles.lead}>
            Aqui o OKR não é só cadastro de metas: é um ritual de acompanhamento contínuo.
          </p>
          <ul className={styles.bullets}>
            <li>
              <strong>OKR</strong> é o seu objetivo qualitativo · onde você quer chegar.
            </li>
            <li>
              <strong>KR</strong> (Key Result) é o resultado quantitativo que comprova o avanço.
            </li>
            <li>O valor aparece no <strong>check-in recorrente</strong>, não no cadastro.</li>
          </ul>
          <div className={styles.callout}>
            Caminho mais rápido pra valor: crie um ciclo, defina poucos OKRs com KRs mensuráveis e
            faça check-ins toda semana.
          </div>
        </>
      ),
    },
    {
      id: 'cycle',
      title: 'Ciclo',
      icon: CalendarRange,
      body: (
        <>
          <p className={styles.lead}>
            O ciclo é o período de acompanhamento das metas · sua empresa escolhe a duração: mensal,
            bimestral, trimestral, quadrimestral, semestral ou anual.
          </p>
          <ul className={styles.bullets}>
            <li>
              Sempre em <strong>meses redondos</strong>: começa no dia 1 e termina no último dia do
              mês. Ex.: um ciclo trimestral vai de 01/04 a 30/06.
            </li>
            <li>
              O <strong>primeiro mês do ciclo novo</strong> é a janela de ajuste do anterior · nele os
              dois convivem, e o anterior encerra sozinho quando o mês vira.
            </li>
            <li>Você pode manter até 2 ciclos ativos ao mesmo tempo.</li>
          </ul>
          <div className={styles.callout}>
            Não precisa esticar o ciclo pra ganhar essa sobreposição: cadastre o período fechado e a
            janela de ajuste acontece automática no primeiro mês do ciclo seguinte.
          </div>
        </>
      ),
    },
    {
      id: 'okr-org-team',
      title: 'OKR de Organização e de Time',
      icon: Building2,
      body: (
        <>
          <p className={styles.lead}>Quem enxerga e contribui depende do tipo do OKR:</p>
          <ul className={styles.bullets}>
            <li>
              <strong>OKR de Organização</strong>: visível para toda a empresa.
            </li>
            <li>
              <strong>OKR de Time</strong>: visível apenas para o time envolvido. Ex: o OKR do time
              Comercial só aparece, e só recebe KRs, para quem é do Comercial.
            </li>
          </ul>
          <div className={styles.callout}>
            <strong>Time Squad</strong> é a exceção: é público para toda a organização, pra montar
            equipes multidisciplinares com gente de áreas diferentes no mesmo objetivo.
          </div>
        </>
      ),
    },
    {
      id: 'kr-children',
      title: 'KR e sub-KR',
      icon: ListTree,
      body: (
        <>
          <p className={styles.lead}>
            Um KR pode ser decomposto em sub-KRs quando faz sentido dividir a meta.
          </p>
          <div className={styles.tree}>
            <div className={styles.treeRoot}>KR: Gerar 500 leads</div>
            <div className={styles.treeChild}>sub-KR 1: Gerar 300 leads</div>
            <div className={styles.treeChild}>sub-KR 2: Gerar 200 leads</div>
          </div>
          <ul className={styles.bullets}>
            <li>O KR de origem não recebe check-in · o check-in acontece nos sub-KRs.</li>
            <li>O resultado do KR de origem é a <strong>soma dos sub-KRs</strong>.</li>
            <li>O KR de origem assume o <strong>pior status</strong> entre os sub-KRs.</li>
          </ul>
        </>
      ),
    },
    {
      id: 'close-vs-delete',
      title: 'Encerrar x Excluir',
      icon: Archive,
      body: (
        <>
          <p className={styles.lead}>Duas ações diferentes para tirar um OKR ou KR do fluxo:</p>
          <div className={styles.splitItem}>
            <div className={styles.splitHead}>
              <Archive size={18} strokeWidth={1.8} aria-hidden="true" />
              <span>Encerrar · concluído</span>
            </div>
            <p className={styles.splitText}>
              Fica somente leitura, não recebe check-in, não gera notificação e o resultado
              <strong> soma no fechamento</strong> do ciclo.
            </p>
          </div>
          <div className={styles.splitItem}>
            <div className={styles.splitHead}>
              <Trash2 size={18} strokeWidth={1.8} aria-hidden="true" />
              <span>Excluir</span>
            </div>
            <p className={styles.splitText}>
              Apaga o OKR/KR e <strong>desconsidera os resultados</strong>, como se nunca tivesse
              existido.
            </p>
          </div>
        </>
      ),
    },
    {
      id: 'start',
      title: 'Pronto pra começar',
      icon: Rocket,
      body: (
        <>
          <p className={styles.lead}>Seu caminho mais rápido pra valor:</p>
          <div className={styles.callout}>{FINAL_CTA[profile].lead}</div>
        </>
      ),
    },
  ];
}

export default function OkrOnboardingModal({
  open,
  profile,
  onClose,
  onComplete,
}: OkrOnboardingModalProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const steps = buildSteps(profile);
  const step = steps[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === steps.length - 1;
  const StepIcon = step.icon;

  /* Reset do passo no fechamento · próxima abertura começa do início.
     Em handler de evento, não em useEffect. */
  const handleClose = () => {
    setStepIndex(0);
    onClose();
  };

  const handleComplete = () => {
    setStepIndex(0);
    onComplete();
  };

  const actions = (
    <>
      {isFirst ? (
        <Button variant="secondary" size="md" onClick={handleClose}>
          Pular
        </Button>
      ) : (
        <Button
          variant="secondary"
          size="md"
          iconLeading={<ArrowLeft size={18} strokeWidth={1.8} aria-hidden="true" />}
          onClick={() => setStepIndex(i => Math.max(0, i - 1))}
        >
          Voltar
        </Button>
      )}
      {isLast ? (
        <Button variant="primary" size="md" onClick={handleComplete}>
          {FINAL_CTA[profile].cta}
        </Button>
      ) : (
        <Button
          variant="primary"
          size="md"
          iconTrailing={<ArrowRight size={18} strokeWidth={1.8} aria-hidden="true" />}
          onClick={() => setStepIndex(i => Math.min(steps.length - 1, i + 1))}
        >
          {isFirst ? 'Começar' : 'Próximo'}
        </Button>
      )}
    </>
  );

  return (
    <Modal open={open} onClose={handleClose} dismissible title={step.title} size="md" actions={actions}>
      <div className={styles.stepBody}>
        <div className={styles.iconBadge}>
          <StepIcon size={22} strokeWidth={1.7} aria-hidden="true" />
        </div>
        {step.body}
        <div
          className={styles.dots}
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={steps.length}
          aria-valuenow={stepIndex + 1}
          aria-label={`Passo ${stepIndex + 1} de ${steps.length}`}
        >
          {steps.map((s, i) => (
            <span
              key={s.id}
              className={i === stepIndex ? `${styles.dot} ${styles.dotActive}` : styles.dot}
            />
          ))}
        </div>
      </div>
    </Modal>
  );
}
