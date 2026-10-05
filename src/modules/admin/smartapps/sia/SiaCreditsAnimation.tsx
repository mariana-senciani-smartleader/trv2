import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Check, Sparkles } from 'lucide-react';
import { formatNumber } from '../format';
import { findSiaAction, type SiaAction } from './plans';
import styles from './siaCreditsAnimation.module.css';

type ActionId = SiaAction['id'];

interface DemoStep {
  id: ActionId;
  label: string;
  credits: number;
}

const BALANCE = 100;
const MOCK_MS = 1900;
const CHARGE_MS = 1100;
const HOLD_MS = 3500;
const REDUCED_QUERY = '(prefers-reduced-motion: reduce)';

const STEP_DEFS: { id: ActionId; label: string }[] = [
  { id: 'chat', label: 'Pergunta no chat' },
  { id: 'text-edit', label: 'Melhorar um texto' },
  { id: 'individual-report', label: 'Relatório individual' },
  { id: 'consolidated-report', label: 'Relatório consolidado' },
  { id: 'climate-analysis', label: 'Análise de clima' },
  { id: 'pdi-builder', label: 'PDI com o PDI Builder' },
];

const STEPS: DemoStep[] = STEP_DEFS.map(({ id, label }) => ({
  id,
  label,
  credits: findSiaAction(id).credits,
}));
const SCENE_COUNT = STEPS.length;
const SUMMARY_TICK = SCENE_COUNT * 2;
const TOTAL_COST = STEPS.reduce((sum, s) => sum + s.credits, 0);
const SPENT_BEFORE: number[] = STEPS.map((_, i) => STEPS.slice(0, i).reduce((sum, s) => sum + s.credits, 0));

function creditsWord(n: number): string {
  return n === 1 ? 'crédito' : 'créditos';
}

const SUMMARY_LINE = `Estas ${SCENE_COUNT} ações usam, em média, ${TOTAL_COST} créditos`;

const SUMMARY = `Exemplo com ${BALANCE} créditos. Em média: ${STEPS.map(
  (s) => `${s.label} usa ${s.credits} ${creditsWord(s.credits)}`,
).join(', ')}. Ao todo, ${TOTAL_COST} créditos, restando ${BALANCE - TOTAL_COST}.`;

function subscribeReduced(onChange: () => void): () => void {
  const mql = window.matchMedia(REDUCED_QUERY);
  mql.addEventListener('change', onChange);
  return () => mql.removeEventListener('change', onChange);
}
const getReduced = (): boolean => window.matchMedia(REDUCED_QUERY).matches;
const getReducedServer = (): boolean => false;

/* ---------- mini mocks de produto (puramente visuais, aria-hidden no wrapper) ---------- */

function ChatMock() {
  return (
    <div className={styles.chat}>
      <div className={styles.userBubble}>
        <span className={styles.typed}>Como dar um feedback difícil?</span>
      </div>
      <div className={styles.siaBubble}>
        <p className={styles.siaTag}>
          <Sparkles size={12} aria-hidden="true" /> SIA
        </p>
        <span className={styles.line} />
        <span className={styles.line} />
        <span className={styles.line} />
      </div>
    </div>
  );
}

function TextEditMock() {
  return (
    <div className={styles.edit}>
      <span className={styles.fieldLabel}>Objetivo do trimestre</span>
      <div className={styles.field}>
        <p className={styles.roughText}>Fazer um bom trabalho com os clientes e ser legal com eles.</p>
        <p className={styles.betterText}>Atender cada cliente com clareza e empatia, entregando resultados consistentes.</p>
      </div>
      <span className={styles.pill}>
        <Sparkles size={12} aria-hidden="true" /> Melhorar com SIA
      </span>
    </div>
  );
}

const COMPETENCIES = ['Comunicação', 'Liderança', 'Entrega'];

function IndividualReportMock() {
  return (
    <div className={styles.report}>
      <div className={styles.reportHead}>
        <span className={styles.avatar} />
        <span className={styles.reportTitle}>Relatório individual</span>
      </div>
      <div className={styles.compList}>
        {COMPETENCIES.map((name) => (
          <div key={name} className={styles.comp}>
            <span className={styles.compName}>{name}</span>
            <span className={styles.compTrack}>
              <span className={styles.compFill} />
            </span>
          </div>
        ))}
      </div>
      <div className={styles.strengths}>
        <p className={styles.strengthsTitle}>Pontos fortes</p>
        <span className={styles.line} />
        <span className={styles.line} />
      </div>
    </div>
  );
}

const TEAM_ROWS = ['a', 'b', 'c', 'd'];

function ConsolidatedReportMock() {
  return (
    <div className={styles.group}>
      <p className={styles.mockTitle}>Consolidado da equipe</p>
      <div className={styles.groupBody}>
        <div className={styles.rows}>
          {TEAM_ROWS.map((key) => (
            <div key={key} className={styles.row}>
              <span className={styles.avatar} />
              <span className={styles.rowLine} />
            </div>
          ))}
        </div>
        <div className={styles.bars}>
          {TEAM_ROWS.map((key) => (
            <span key={key} className={styles.bar} />
          ))}
        </div>
      </div>
    </div>
  );
}

function ClimateMock() {
  return (
    <div className={styles.climate}>
      <div className={styles.gaugeWrap}>
        <svg className={styles.gauge} viewBox="0 0 100 56" aria-hidden="true">
          <path className={styles.gaugeTrack} d="M10 50 A40 40 0 0 1 90 50" pathLength={100} fill="none" />
          <path className={styles.gaugeValue} d="M10 50 A40 40 0 0 1 90 50" pathLength={100} fill="none" />
        </svg>
        <span className={styles.score}>78</span>
      </div>
      <ul className={styles.insights}>
        <li className={styles.insight}>
          <span className={styles.insightDot} />
          Comunicação entre times em alta
        </li>
        <li className={styles.insight}>
          <span className={styles.insightDotWarn} />
          Carga de trabalho pede atenção
        </li>
      </ul>
    </div>
  );
}

const PDI_GOALS = [
  'Liderar a reunião semanal do time',
  'Concluir o curso de feedback',
  'Praticar 1:1 quinzenal',
  'Mentoria mensal com a gestora',
];

function PdiMock() {
  return (
    <div className={styles.pdi}>
      <p className={styles.mockTitle}>PDI · 4 metas</p>
      <ul className={styles.goals}>
        {PDI_GOALS.map((goal) => (
          <li key={goal} className={styles.goal}>
            <span className={styles.box}>
              <Check size={10} strokeWidth={3} aria-hidden="true" />
            </span>
            <span className={styles.goalText}>{goal}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SceneMock({ id }: { id: ActionId }) {
  switch (id) {
    case 'chat':
      return <ChatMock />;
    case 'text-edit':
      return <TextEditMock />;
    case 'individual-report':
      return <IndividualReportMock />;
    case 'consolidated-report':
      return <ConsolidatedReportMock />;
    case 'climate-analysis':
      return <ClimateMock />;
    case 'pdi-builder':
      return <PdiMock />;
    default:
      return null;
  }
}

function ActionList() {
  return (
    <ul className={styles.actionList}>
      {STEPS.map((s) => (
        <li key={s.id} className={styles.actionRow}>
          <span className={styles.actionLabel}>{s.label}</span>
          <span className={styles.actionCost}>
            −{formatNumber(s.credits)} {creditsWord(s.credits)}
          </span>
        </li>
      ))}
    </ul>
  );
}

/* Animação didática · cada ação acontece num mini mock do produto e depois consome créditos (custos médios). */
export default function SiaCreditsAnimation() {
  const reduced = useSyncExternalStore(subscribeReduced, getReduced, getReducedServer);
  const [tick, setTick] = useState(0);
  const [visible, setVisible] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const view = reduced ? SUMMARY_TICK : tick;
  const running = visible && !reduced;

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry) setVisible(entry.isIntersecting);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!running) return undefined;
    let delay = MOCK_MS;
    if (tick >= SUMMARY_TICK) delay = HOLD_MS;
    else if (tick % 2 === 1) delay = CHARGE_MS;
    const id = window.setTimeout(() => {
      setTick((t) => (t >= SUMMARY_TICK ? 0 : t + 1));
    }, delay);
    return () => window.clearTimeout(id);
  }, [running, tick]);

  const isSummary = view >= SUMMARY_TICK;
  const sceneIndex = Math.min(Math.floor(view / 2), SCENE_COUNT - 1);
  const charging = !isSummary && view % 2 === 1;
  const current = STEPS[sceneIndex];
  const currentCost = current?.credits ?? 0;
  const spent = isSummary ? TOTAL_COST : (SPENT_BEFORE[sceneIndex] ?? 0) + (charging ? currentCost : 0);
  const remaining = BALANCE - spent;

  return (
    <div ref={rootRef} className={styles.root} role="img" aria-label={SUMMARY}>
      <div className={styles.stage} aria-hidden="true">
        {isSummary ? (
          <div key="summary" className={reduced ? styles.mockStatic : styles.mock}>
            <ActionList />
          </div>
        ) : (
          <div key={sceneIndex} className={styles.mock}>
            {current && <SceneMock id={current.id} />}
          </div>
        )}
      </div>

      <div className={styles.balance} aria-hidden="true">
        <div className={styles.sceneRow}>
          <span className={styles.sceneLabel}>{isSummary ? 'Resumo' : current?.label}</span>
          <span className={styles.stepText}>
            {isSummary ? `${SCENE_COUNT} ações` : `${sceneIndex + 1} de ${SCENE_COUNT}`}
          </span>
        </div>

        <div className={styles.balanceHead}>
          <span className={styles.balanceLabel}>Créditos de exemplo</span>
          <span key={remaining} className={styles.counter}>
            {formatNumber(remaining)} <span className={styles.counterUnit}>de {formatNumber(BALANCE)} créditos</span>
          </span>
        </div>

        <div className={styles.lane}>
          {charging && (
            <span key={sceneIndex} className={styles.chip}>
              −{formatNumber(currentCost)} {creditsWord(currentCost)}
            </span>
          )}
        </div>

        <div className={styles.track}>
          <div className={styles.fill} style={{ transform: `scaleX(${remaining / BALANCE})` }} />
        </div>

        <p className={isSummary ? styles.captionStrong : styles.caption}>
          {isSummary ? SUMMARY_LINE : 'Valores médios · cada ação usa, em média, o indicado'}
        </p>

        <div className={styles.dots}>
          {STEPS.map((s, i) => {
            const done = isSummary || i < sceneIndex || (i === sceneIndex && charging);
            const active = !isSummary && i === sceneIndex;
            return <span key={s.id} className={active ? styles.dotActive : done ? styles.dotDone : styles.dot} />;
          })}
        </div>
      </div>
    </div>
  );
}
