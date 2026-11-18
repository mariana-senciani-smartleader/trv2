import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import {
  ArrowLeft,
  Ban,
  Plus,
  Check,
  ChevronDown,
  Clock,
  Circle,
  RotateCcw,
  Scale,
  Target,
} from 'lucide-react';
import { Alert, Avatar, Button, DropdownMenu, Tag } from '@smartleader/ui';

import { GoalsShell } from '../components/GoalsShell';
import { CloseGoalModal } from '../components/CloseGoalModal';
import { CreateGoalModal } from '../components/CreateGoalModal';
import {
  PLAN_STATUS_LABEL,
  closeGoal,
  createGoal,
  findPerson,
  reactivateGoal,
} from '../data/goal-plans';
import {
  canReactivate,
  formatDate,
  formatMonthRef,
  freeWeight,
  goalsRoleOf,
  mayCloseGoals,
  totalWeight,
} from '../rules';
import { useProfile } from '../../../../hooks/useProfile';
import { isClosingGoalsAllowed } from '../data/plan-configs';
import { decimal2 } from '../rules/format';
import type { PlanGoal, PlanPerson } from '../types';
import styles from '../styles/plan.module.css';

const CYCLE_YEAR = 2026;

interface GoalCardProps {
  goal: PlanGoal;
  /** Ações só existem com a flag ligada (cenário 9 do card). */
  closingAllowed: boolean;
  reactivationAllowed: boolean;
  onClose: () => void;
  onReactivate: () => void;
}

function GoalCard({
  goal,
  closingAllowed,
  reactivationAllowed,
  onClose,
  onReactivate,
}: GoalCardProps) {
  const [expanded, setExpanded] = useState(false);
  const closed = goal.state === 'closed';

  const menuItems = closed
    ? [
        {
          id: 'reactivate',
          label: 'Reativar meta',
          icon: <RotateCcw size={16} />,
          onSelect: onReactivate,
          disabled: !reactivationAllowed,
        },
      ]
    : [
        {
          id: 'close',
          label: 'Encerrar meta',
          icon: <Ban size={16} />,
          onSelect: onClose,
        },
      ];

  return (
    <div className={`${styles.goalCard} ${closed ? styles.goalCardClosed : ''}`.trim()}>
      <div className={styles.goalHead}>
        <div className={styles.goalIcon}>
          <Target size={18} strokeWidth={1.8} />
        </div>

        <div className={styles.goalIdentity}>
          <div className={styles.goalTitleLine}>
            <span className={`${styles.goalCode} ${closed ? styles.goalCodeClosed : ''}`.trim()}>
              {goal.code}
            </span>
            <Tag
              size="sm"
              color={closed ? 'gray' : 'success'}
              leadingIcon={<Scale size={13} />}
            >
              Peso: {goal.weightPercent}%
            </Tag>
            {closed && (
              <Tag size="sm" color="gray" leadingIcon={<Ban size={13} />}>
                Encerrada
              </Tag>
            )}
          </div>
          {goal.title && <p className={styles.goalSubtitle}>{goal.title}</p>}
        </div>

        <div className={styles.goalActions}>
          {closingAllowed && (
            <DropdownMenu
              items={menuItems}
              /* `triggerLabel`, não `trigger` · o DS desenha o kebab e usa o
                 texto como `aria-label`. Com um `trigger` próprio o rótulo
                 virava texto na tela ("Ações da Meta 01"). */
              triggerLabel={`Ações da ${goal.code}`}
              placement="bottom-end"
            />
          )}
          <Button
            size="sm"
            variant="tertiary"
            iconOnly
            aria-label={expanded ? `Recolher ${goal.code}` : `Expandir ${goal.code}`}
            aria-expanded={expanded}
            onClick={() => setExpanded((v) => !v)}
          >
            <ChevronDown
              size={18}
              className={`${styles.chevron} ${expanded ? styles.chevronOpen : ''}`.trim()}
            />
          </Button>
        </div>
      </div>

      {expanded && (
        <div className={styles.goalBody}>
          {closed && goal.closure ? (
            <>
              <p className={styles.closureReason}>
                <strong>Justificativa:</strong> {goal.closure.reason}
              </p>
              <div className={styles.closureMeta}>
                <span>Mês de referência: {formatMonthRef(goal.closure.referenceMonth)}</span>
                <span>Encerrada por {goal.closure.authorName}</span>
                <span>em {formatDate(goal.closure.closedAt)}</span>
              </div>
              <p className={styles.closureReason}>
                O resultado apurado até o mês de referência está preservado. Os meses seguintes não
                recebem lançamento nem apuração.
              </p>
            </>
          ) : (
            <p>Os lançamentos e a apuração mensal desta meta aparecem aqui.</p>
          )}
        </div>
      )}
    </div>
  );
}

function PersonHeader({ person }: { person: PlanPerson }) {
  const weight = totalWeight(person);
  const status = person.planStatus;

  return (
    <div className={styles.personCard}>
      {/* `Avatar` do DS · segunda cópia do mesmo fallback à mão que havia no
          `GoalPlansView`, e que dependia das classes `.avatar`/`.avatarFallback`
          deste arquivo de estilo. */}
      <Avatar
        size="md"
        src={person.avatarUrl}
        initials={person.name.charAt(0).toUpperCase()}
        color={person.avatarColor}
        alt=""
      />

      <div className={styles.identity}>
        <div className={styles.nameLine}>
          <span className={styles.name}>{person.name}</span>
          {person.isNew && (
            <Tag size="sm" color="brand">
              Novo
            </Tag>
          )}
        </div>
        <div className={styles.metaLine}>
          <span>{person.role}</span>
          <span className={styles.metaSep}>•</span>
          <span className={styles.metaItem}>
            <Target size={14} /> {person.goals.length} metas
          </span>
          <span className={styles.metaSep}>•</span>
          <span className={styles.metaItem}>
            <Scale size={14} /> Peso: {decimal2(weight)}%
          </span>
        </div>
      </div>

      <Tag
        size="sm"
        color={
          status === 'approved'
            ? 'success'
            : status === 'returned'
              ? 'error'
              : status === 'awaiting-validation'
                ? 'warning'
                : status === 'started'
                  ? 'brand'
                  : 'gray'
        }
        leadingIcon={
          status === 'approved' ? (
            <Check size={13} />
          ) : status === 'not-started' ? (
            <Circle size={13} />
          ) : (
            <Clock size={13} />
          )
        }
      >
        {PLAN_STATUS_LABEL[status]}
      </Tag>

      <DropdownMenu
        items={[{ id: 'noop', label: 'Ver histórico do plano' }]}
        triggerLabel={`Ações do plano de ${person.name}`}
        placement="bottom-end"
      />
    </div>
  );
}

export function GoalPlanDetailView() {
  const { personId } = useParams();
  const navigate = useNavigate();
  const [closingGoal, setClosingGoal] = useState<PlanGoal | null>(null);
  /** Rejeição vinda do store · o equivalente à resposta do backend. */
  const [error, setError] = useState<string | null>(null);
  const [creatingGoal, setCreatingGoal] = useState(false);
  /* Bump força o re-render depois das mutações no store de módulo · o store é
     mock e não notifica, então a view precisa de um gatilho explícito. */
  const [revision, setRevision] = useState(0);

  const { currentProfile } = useProfile();
  const role = goalsRoleOf(currentProfile);

  const person = findPerson(personId);
  if (!person) return <Navigate to="/goals/plan" replace />;

  /* Duas condições independentes · a flag libera o recurso para o cliente, o
     papel decide quem executa. Colaborador só visualiza mesmo com a flag ligada
     (cenário 10 do card). */
  const closingAllowed = isClosingGoalsAllowed() && mayCloseGoals(role);
  const reactivationAllowed = canReactivate(person);
  const free = freeWeight(person);

  const handleConfirmClose = (input: { referenceMonth: string; reason: string }) => {
    if (!closingGoal) return;
    const result = closeGoal(
      person.id,
      closingGoal.id,
      { ...input, authorName: 'Você' },
      role,
    );
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setClosingGoal(null);
    setRevision((r) => r + 1);
  };

  return (
    <GoalsShell planTabs>
      <div className={styles.detailBack}>
        <Button
          variant="secondary"
          iconLeading={<ArrowLeft size={16} />}
          onClick={() => navigate('/goals/plan')}
        >
          Voltar
        </Button>
      </div>

      {error && <Alert color="error" size="full-width" role="alert" title={error} />}

      <PersonHeader person={person} />

      {free > 0 && (
        <div className={styles.weightSummary} key={revision}>
          <span>
            Soma dos pesos do plano: <span className={styles.weightValue}>{totalWeight(person)}%</span>
          </span>
          <span>
            Peso livre por meta encerrada: <span className={styles.weightValue}>{free}%</span>
          </span>
          <span>
            No fechamento, cada meta contribui com o peso próprio dividido pela soma total.
          </span>
          {closingAllowed && (
            <Button
              size="sm"
              variant="secondary"
              iconLeading={<Plus size={14} />}
              onClick={() => setCreatingGoal(true)}
            >
              Criar meta com o peso livre
            </Button>
          )}
        </div>
      )}

      {/* Aviso do cenário 7 · depois que existe meta nova, a reativação some.
          Sem dizer o motivo, o item some do menu e parece bug. */}
      {!reactivationAllowed && person.goals.some((g) => g.state === 'closed') && (
        <Alert
          color="gray"
          size="full-width"
          title="Reativação indisponível"
          description="Já existe meta criada no plano depois do encerramento, então as metas encerradas não podem mais voltar."
        />
      )}

      <div className={styles.rows}>
        {person.goals.map((goal) => (
          <GoalCard
            key={goal.id}
            goal={goal}
            closingAllowed={closingAllowed}
            reactivationAllowed={reactivationAllowed}
            onClose={() => setClosingGoal(goal)}
            onReactivate={() => {
              const result = reactivateGoal(person.id, goal.id, role);
              if (!result.ok) {
                setError(result.error);
                return;
              }
              setRevision((r) => r + 1);
            }}
          />
        ))}
      </div>

      {creatingGoal && (
        <CreateGoalModal
          freeWeight={free}
          currentTotal={totalWeight(person)}
          onClose={() => setCreatingGoal(false)}
          onConfirm={(input) => {
            const result = createGoal(person.id, input, role);
            if (!result.ok) {
              setError(result.error);
              return;
            }
            setCreatingGoal(false);
            setRevision((r) => r + 1);
          }}
        />
      )}

      <CloseGoalModal
        open={closingGoal !== null}
        goal={closingGoal}
        cycleYear={CYCLE_YEAR}
        onClose={() => setClosingGoal(null)}
        onConfirm={handleConfirmClose}
      />
    </GoalsShell>
  );
}
