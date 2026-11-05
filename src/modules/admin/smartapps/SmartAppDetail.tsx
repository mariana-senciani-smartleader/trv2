import { Fragment, useState, useEffect, useRef, type ReactNode } from 'react';
import {
  Activity,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BadgeCheck,
  BarChart3,
  BookOpen,
  Brain,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Code,
  Database,
  Gamepad2,
  Gift,
  Globe,
  Lock,
  Mail,
  Megaphone,
  MessagesSquare,
  Maximize2,
  Minus,
  Play,
  Plug,
  Receipt,
  RefreshCw,
  Share2,
  ShieldCheck,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import { createPortal } from 'react-dom';
import { Checkbox, ContentContainer, HelpIcon, OptionLedger, SegmentedControl } from '@smartleader/ui';
import type { AdmissionUsageData, BillingData, BillingEntry, FaqItem, SiaBillingPeriod, SiaLedgerEntry, SiaUsageData, FeatureVisual, PricingPlan, RoadmapGroup, SmartAppFeature, SmartAppProduct, TrustItem, UsageData } from './data';
import ApiPanel from './panels/ApiPanel';
import UsagePanel from './panels/UsagePanel';
import BillingPanel from './panels/BillingPanel';
import { InviteUsagePanel } from './panels/InviteUsagePanel';
import { InviteBillingPanel } from './panels/InviteBillingPanel';
import AdmissionUsagePanel from './panels/AdmissionUsagePanel';
import SmartboardingPricingExtras from './smartboarding/SmartboardingPricingExtras';
import { EXTRA_PACKAGE_MODAL_COPY, SMARTBOARDING_CONTRACT_TERMS, extraAdmissionPackages, findSmartboardingPlan } from './smartboarding/plans';
import { buildAdmissionStatement, buildAdmissionUsage } from './smartboarding/mock';
import SiaUsagePanel from './panels/SiaUsagePanel';
import SiaLedgerPanel from './panels/SiaLedgerPanel';
import SiaBillingPanel from './panels/SiaBillingPanel';
import CapContractModal from './panels/CapContractModal';
import SiaCreditsModal from './sia/SiaCreditsModal';
import SiaPricingExtras from './sia/SiaPricingExtras';
import PackSuccess from './sia/PackSuccess';
import { SIA_ACTION_COUNT } from './sia/copy';
import {
  SIA_ANNUAL_DISCOUNT_LABEL,
  SIA_CONTRACT_TERMS,
  SIA_CREDIT_DEFINITION,
  SIA_CREDIT_PACKS,
  SIA_PACK_MODAL_COPY,
  SIA_PACK_TERMS,
  SIA_SUBSCRIPTION_MODAL_COPY,
  SIA_CREDIT_STEPS,
  findSiaPlan,
  nextSiaStep,
  siaMonthlyCredits,
  siaUsagePrice,
  siaPacksAsCapPackages,
  siaStepsAsCapPackages,
  toSiaPricingPlans,
} from './sia/plans';
import { SIA_MOCK_PRO_CREDITS, SIA_MOCK_TODAY, buildSiaLedger, buildSiaStatement, buildSiaUsage } from './sia/mock';
import styles from './styles/smartappDetail.module.css';

type SmartAppTab = 'overview' | 'api' | 'usage' | 'billing';

function FaqSection({ items }: { items: FaqItem[] }) {
  const [openIds, setOpenIds] = useState<Set<number>>(new Set());

  function toggle(id: number) {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <>
      <div className={styles.sectionTitleGroup}>
        <h2 className={styles.sectionTitle}>Perguntas frequentes</h2>
        <p className={styles.sectionSubtitle}>
          Tudo que você precisa saber antes de contratar.
        </p>
      </div>
      <div className={styles.faqGrid}>
        {items.map((item, i) => {
          const open = openIds.has(i);
          return (
            <div key={item.question} className={`${styles.faqItem} ${open ? styles.faqItemOpen : ''}`}>
              <button
                type="button"
                className={styles.faqQuestion}
                onClick={() => toggle(i)}
                aria-expanded={open}
              >
                <span className={styles.faqQuestionText}>{item.question}</span>
                <span className={styles.faqChevron} aria-hidden="true">
                  <ChevronDown size={18} strokeWidth={2} />
                </span>
              </button>
              <div className={styles.faqAnswerWrapper}>
                <p className={styles.faqAnswer}>{item.answer}</p>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

/* Cycle of icons used for overview highlights (maps to heading index).
   Order matches contentBlocks: [sync, endpoints, realtime, security] */
const OVERVIEW_HIGHLIGHT_ICONS: ReactNode[] = [
  <RefreshCw size={16} strokeWidth={2.25} />,
  <Share2 size={16} strokeWidth={2.25} />,
  <Activity size={16} strokeWidth={2.25} />,
  <ShieldCheck size={16} strokeWidth={2.25} />,
];

/* Distinct accent class per highlight — cycles through */
const OVERVIEW_HIGHLIGHT_ACCENTS = [
  'overviewHighlightBrand',
  'overviewHighlightSuccess',
  'overviewHighlightWarning',
  'overviewHighlightNeutral',
];

interface ContentBlock { text?: string; heading?: string }

interface ParsedContent {
  lead: string[];
  highlights: { heading: string; text: string }[];
}

function parseContentBlocks(blocks: ContentBlock[]): ParsedContent {
  const lead: string[] = [];
  const highlights: { heading: string; text: string }[] = [];
  let i = 0;

  /* Collect leading text blocks (before any heading) as the intro */
  while (i < blocks.length && !blocks[i].heading) {
    if (blocks[i].text) lead.push(blocks[i].text!);
    i++;
  }

  /* Group each heading with all following text blocks until next heading */
  while (i < blocks.length) {
    if (blocks[i].heading) {
      const heading = blocks[i].heading!;
      const parts: string[] = [];
      i++;
      while (i < blocks.length && !blocks[i].heading) {
        if (blocks[i].text) parts.push(blocks[i].text!);
        i++;
      }
      highlights.push({ heading, text: parts.join(' ') });
    } else {
      i++;
    }
  }

  return { lead, highlights };
}

/* =====================================================
   Pesquisas-specific callout. Floating emojis convey the
   social / voice identity of the Pesquisas module. Renders
   in place of the generic Pro callout only for this product.
   ===================================================== */
const PESQUISAS_VOICE_EMOJIS = ['😊', '💡', '❤️', '🎯', '🌟', '💬', '🤝', '👥', '🙌', '✨', '🎉', '📣'];

function PesquisasVoiceCallout() {
  return (
    <div className={styles.voiceCallout}>
      {/* Ambient color blooms behind everything */}
      <div className={styles.voiceBloom1} aria-hidden="true" />
      <div className={styles.voiceBloom2} aria-hidden="true" />

      {/* Floating emoji field */}
      <div className={styles.voiceEmojiField} aria-hidden="true">
        {PESQUISAS_VOICE_EMOJIS.map((e, i) => (
          <span key={i} className={styles.voiceEmoji}>{e}</span>
        ))}
      </div>

      {/* Content */}
      <div className={styles.voiceContent}>
        <span className={styles.voiceBadge}>
          <Megaphone size={14} strokeWidth={2} />
          <span>DÊ VOZ À SUA EQUIPE</span>
        </span>
        <h2 className={styles.voiceHeading}>
          Cada resposta é uma oportunidade de{' '}
          <span className={styles.voiceHeadingAccent}>transformar</span> sua organização.
        </h2>
        <p className={styles.voiceSubheading}>
          Descubra o que motiva, inspira e preocupa sua equipe. Transforme sentimentos em ações que constroem uma cultura forte.
        </p>

        <div className={styles.voiceStats}>
          <div className={styles.voiceStat}>
            <span className={styles.voiceStatNumber}>+84%</span>
            <span className={styles.voiceStatLabel}>participação média em Pulse</span>
          </div>
          <div className={styles.voiceStatDivider} aria-hidden="true" />
          <div className={styles.voiceStat}>
            <span className={styles.voiceStatNumber}>60s</span>
            <span className={styles.voiceStatLabel}>tempo médio de resposta</span>
          </div>
          <div className={styles.voiceStatDivider} aria-hidden="true" />
          <div className={styles.voiceStat}>
            <span className={styles.voiceStatNumber}>7</span>
            <span className={styles.voiceStatLabel}>tipos de pesquisa em uma plataforma</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =====================================================
   Jornada-specific callout. Floating game icons + neon
   halo convey the gamified identity of the Jornada module.
   Renders in place of the generic Pro callout only for
   this product. Always dark styling regardless of theme.
   ===================================================== */
const JORNADA_GAME_ICONS = ['🏆', '🎯', '⚡', '💎', '🎮', '👑', '🔥', '⭐', '🚀', '🎖️', '🏅', '🪙'];

function JornadaGameCallout() {
  return (
    <div className={styles.gameCallout}>
      {/* Neon halos in the background */}
      <div className={styles.gameBloom1} aria-hidden="true" />
      <div className={styles.gameBloom2} aria-hidden="true" />
      <div className={styles.gameBloom3} aria-hidden="true" />

      {/* Scanline grid overlay */}
      <div className={styles.gameGrid} aria-hidden="true" />

      {/* Floating game icons */}
      <div className={styles.gameIconField} aria-hidden="true">
        {JORNADA_GAME_ICONS.map((e, i) => (
          <span key={i} className={styles.gameIcon}>{e}</span>
        ))}
      </div>

      {/* Content */}
      <div className={styles.gameContent}>
        <span className={styles.gameBadge}>
          <Gamepad2 size={14} strokeWidth={2.5} />
          <span>JORNADA GAMIFICADA</span>
        </span>
        <h2 className={styles.gameHeading}>
          Missão, <span className={styles.gameHeadingAccent}>ranking</span>, recompensa.
        </h2>
        <p className={styles.gameSubheading}>
          Cada missão é uma conquista. Transforme a rotina em XP, emblemas e SmartCoin que o time inteiro vê acontecer em tempo real.
        </p>

        <div className={styles.gameStats}>
          <div className={styles.gameStat}>
            <span className={styles.gameStatNumber}>9</span>
            <span className={styles.gameStatLabel}>módulos conectados em tempo real</span>
          </div>
          <div className={styles.gameStatDivider} aria-hidden="true" />
          <div className={styles.gameStat}>
            <span className={styles.gameStatNumber}>∞</span>
            <span className={styles.gameStatLabel}>missões customizadas pela empresa</span>
          </div>
          <div className={styles.gameStatDivider} aria-hidden="true" />
          <div className={styles.gameStat}>
            <span className={styles.gameStatNumber}>🪙</span>
            <span className={styles.gameStatLabel}>moeda com nome próprio, trocada no Marketplace</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =====================================================
   Marketplace-specific callout · "Ciclo da Recompensa".
   Unique concept · narrates the economic loop that only
   the Marketplace has: Missão → SmartCoin → Aprovação →
   Recompensa. 4 stations linked by a pulsing connector
   that runs the full circuit on loop · the opposite of
   floating/dispersed elements. Renders in place of the
   generic callout only for this product.
   ===================================================== */
function MarketplaceCycleCallout() {
  return (
    <div className={styles.cycleCallout}>
      {/* Ambient blooms · green Marketplace + warm orange */}
      <div className={styles.cycleBloom1} aria-hidden="true" />
      <div className={styles.cycleBloom2} aria-hidden="true" />

      {/* Header · eyebrow + heading + subheading */}
      <div className={styles.cycleHeader}>
        <span className={styles.cycleBadge}>
          <Gift size={14} strokeWidth={2.5} />
          <span>CICLO DA RECOMPENSA</span>
        </span>
        <h2 className={styles.cycleHeading}>
          Do esforço à entrega · em{' '}
          <span className={styles.cycleHeadingAccent}>4 passos</span>{' '}
          que rodam sozinhos.
        </h2>
        <p className={styles.cycleSubheading}>
          Cada missão concluída na Jornada vira SmartCoin · cada SmartCoin acumulada vira recompensa escolhida pelo próprio colaborador · tudo sem você mexer num dedo depois de configurar.
        </p>
      </div>

      {/* Circuit track · 4 stations linked by animated connectors */}
      <div className={styles.cycleTrack} aria-hidden="true">
        {/* Station 1 · Missão */}
        <div className={styles.cycleStation}>
          <div className={`${styles.cycleStationIcon} ${styles.cycleStation1Icon}`}>
            <span className={styles.cycleStationEmoji}>🎯</span>
          </div>
          <span className={styles.cycleStationLabel}>Missão</span>
          <span className={styles.cycleStationSub}>concluída na Jornada</span>
        </div>

        {/* Connector 1 → 2 · pulse travels left-to-right */}
        <div className={styles.cycleConnector}>
          <span className={styles.cyclePulse} style={{ animationDelay: '0s' }} />
        </div>

        {/* Station 2 · SmartCoin */}
        <div className={styles.cycleStation}>
          <div className={`${styles.cycleStationIcon} ${styles.cycleStation2Icon}`}>
            <span className={`${styles.cycleStationEmoji} ${styles.cycleCoinSpin}`}>🪙</span>
          </div>
          <span className={styles.cycleStationLabel}>SmartCoin</span>
          <span className={styles.cycleStationSub}>creditada em tempo real</span>
        </div>

        {/* Connector 2 → 3 */}
        <div className={styles.cycleConnector}>
          <span className={styles.cyclePulse} style={{ animationDelay: '0.6s' }} />
        </div>

        {/* Station 3 · Aprovação */}
        <div className={styles.cycleStation}>
          <div className={`${styles.cycleStationIcon} ${styles.cycleStation3Icon}`}>
            <BadgeCheck size={28} strokeWidth={2.2} className={styles.cycleCheckIcon} />
          </div>
          <span className={styles.cycleStationLabel}>Aprovação</span>
          <span className={styles.cycleStationSub}>Aberto → Aceito pelo líder</span>
        </div>

        {/* Connector 3 → 4 */}
        <div className={styles.cycleConnector}>
          <span className={styles.cyclePulse} style={{ animationDelay: '1.2s' }} />
        </div>

        {/* Station 4 · Recompensa */}
        <div className={styles.cycleStation}>
          <div className={`${styles.cycleStationIcon} ${styles.cycleStation4Icon}`}>
            <span className={`${styles.cycleStationEmoji} ${styles.cycleGiftBounce}`}>🎁</span>
          </div>
          <span className={styles.cycleStationLabel}>Recompensa</span>
          <span className={styles.cycleStationSub}>entregue ao colaborador</span>
        </div>
      </div>

      {/* Stats rail · same rhythm as Jornada/Pesquisas callouts */}
      <div className={styles.cycleStats}>
        <div className={styles.cycleStat}>
          <span className={styles.cycleStatNumber}>∞</span>
          <span className={styles.cycleStatLabel}>catálogo sem teto no Plano PRO</span>
        </div>
        <div className={styles.cycleStatDivider} aria-hidden="true" />
        <div className={styles.cycleStat}>
          <span className={styles.cycleStatNumber}>🪙</span>
          <span className={styles.cycleStatLabel}>moeda com nome próprio da sua empresa</span>
        </div>
        <div className={styles.cycleStatDivider} aria-hidden="true" />
        <div className={styles.cycleStat}>
          <span className={styles.cycleStatNumber}>0</span>
          <span className={styles.cycleStatLabel}>planilha de controle · histórico completo no módulo</span>
        </div>
      </div>
    </div>
  );
}

/* =====================================================
   SIA-specific callout · "Copiloto de liderança".
   Hub neural central pulsante + chat pills flutuantes
   (cenários reais de gestão) + aurora background + hex
   grid sutil · universo AI aplicado ao contexto de gestão.
   Sibling direto de Pesquisas/Jornada/Marketplace callouts.
   ===================================================== */
/* Chat pills em 4 camadas de profundidade · deep (mal visível, bem no
   fundo) · back (fundo) · mid (médio) · front (próximo, nítido, maior).
   Parallax via opacity + scale + font-size + blur. 14 cenários reais
   distribuídos em 7 zonas verticais · 2 pills por zona pra evitar
   clutter. */
type SiaChatDepth = 'deep' | 'back' | 'mid' | 'front';
interface SiaChatPillData {
  text: string;
  depth: SiaChatDepth;
  top: string;
  left?: string;
  right?: string;
  delay: string;
  duration: string;
  /* Ajuste fino opcional · aplica opacity/blur inline sem trocar o layer
     (mantém tamanho/padding da camada). Útil pra recuar uma pill específica
     sem saltar pra a próxima profundidade. */
  opacity?: number;
  blur?: string;
}

const SIA_CHAT_PILLS: SiaChatPillData[] = [
  /* ===========================================================
     FRONT · 6 pills "mais visíveis" (3 por lado)
     Voz principal · perguntas icônicas do dia a dia do líder.
     =========================================================== */
  { text: '"Como estruturar um feedback difícil?"',      depth: 'front', top: '16%', left: '4%',   delay: '0s',   duration: '11s' },
  { text: '"Como reter um talento chave?"',              depth: 'front', top: '6%',  right: '6%',  delay: '-3s',  duration: '10s' },
  { text: '"PDI pra transição de carreira"',             depth: 'front', top: '62%', right: '4%',  delay: '-6s',  duration: '13s' },
  { text: '"Plano de ação pra baixo desempenho"',        depth: 'mid',   top: '74%', left: '2%',   delay: '-6s',  duration: '12s' },

  /* ===========================================================
     BACKGROUND · 10 pills espalhadas em 3 profundidades
     (3 mid + 4 back + 3 deep) · varia em opacity, blur, scale
     e amplitude de movimento. Cobertura total do painel.
     =========================================================== */
  /* MID (3) · opacity média, sem blur */
  { text: '"Como criar segurança psicológica?"',         depth: 'mid',   top: '26%', left: '15%',  delay: '-3s',  duration: '13s' },
  { text: '"Cultura forte em trabalho híbrido?"',        depth: 'mid',   top: '22%', right: '20%', delay: '-8s',  duration: '14s' },
  { text: '"Roteiro pra uma conversa 1:1"',              depth: 'mid',   top: '30%', right: '5%',  delay: '-2s',  duration: '17s' },

  /* BACK (4) · fundo, opacity baixa, blur sutil */
  { text: '"Construir confiança com time novo?"',        depth: 'back',  top: '36%', left: '18%',  delay: '-7s',  duration: '17s' },
  { text: '"Quando é o momento certo de promover?"',     depth: 'back',  top: '50%', left: '1%',   delay: '-5s',  duration: '18s' },
  { text: '"Contratar ou formar internamente?"',         depth: 'back',  top: '67%', left: '14%',  delay: '-4s',  duration: '17s' },
  { text: '"Ser firme sem ser duro?"',                   depth: 'back',  top: '82%', right: '8%',  delay: '-1s',  duration: '19s' },

  /* DEEP (3) · mal visível, bem no fundo, blur forte */
  { text: '"Priorizar urgente vs importante"',           depth: 'deep',  top: '10%', left: '22%',  delay: '-8s',  duration: '21s' },
  { text: '"Delegar sem micromanagement"',               depth: 'deep',  top: '40%', right: '22%', delay: '-10s', duration: '22s' },
  { text: '"Reconhecer sem gerar ciúme no time?"',       depth: 'deep',  top: '56%', right: '2%',  delay: '-6s',  duration: '23s' },
];

function SiaCopilotCallout() {
  return (
    <div className={styles.siaCallout}>
      {/* Ambient aurora blobs · cyan, indigo, violet */}
      <div className={styles.siaAurora1} aria-hidden="true" />
      <div className={styles.siaAurora2} aria-hidden="true" />
      <div className={styles.siaAurora3} aria-hidden="true" />

      {/* Hex grid overlay (subtle tech pattern) */}
      <div className={styles.siaGrid} aria-hidden="true" />

      {/* Floating chat pills · 3 depth layers */}
      <div className={styles.siaChatField} aria-hidden="true">
        {SIA_CHAT_PILLS.map((pill, i) => {
          const depthClass =
            pill.depth === 'deep'  ? styles.siaChatPillDeep
            : pill.depth === 'back'  ? styles.siaChatPillBack
            : pill.depth === 'front' ? styles.siaChatPillFront
            :                          styles.siaChatPillMid;
          return (
            <span
              key={i}
              className={`${styles.siaChatPill} ${depthClass}`}
              style={{
                top: pill.top,
                left: pill.left,
                right: pill.right,
                animationDelay: pill.delay,
                animationDuration: pill.duration,
                ...(pill.opacity !== undefined ? { opacity: pill.opacity } : {}),
                ...(pill.blur !== undefined ? { filter: `blur(${pill.blur})` } : {}),
              }}
            >
              {pill.text}
            </span>
          );
        })}
      </div>

      {/* Central SIA neural hub · rings + orb */}
      <div className={styles.siaHubWrapper} aria-hidden="true">
        <div className={`${styles.siaRing} ${styles.siaRing1}`} />
        <div className={`${styles.siaRing} ${styles.siaRing2}`} />
        <div className={`${styles.siaRing} ${styles.siaRing3}`} />
        <div className={styles.siaHub}>
          <div className={styles.siaHubInner}>
            <span className={styles.siaHubLabel}>SIA</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className={styles.siaContent}>
        <span className={styles.siaBadge}>
          <Sparkles size={14} strokeWidth={2.5} />
          <span>COPILOTO DE LIDERANÇA</span>
        </span>
        <h2 className={styles.siaHeading}>
          Inteligência que <span className={styles.siaHeadingAccent}>pensa com você</span>.
        </h2>
        <p className={styles.siaSubheading}>
          Conselhos contextualizados, respostas instantâneas e parametrizações sob medida · IA treinada pra realidade de gestão da sua empresa.
        </p>

        <div className={styles.siaStats}>
          <div className={styles.siaStat}>
            <span className={styles.siaStatNumber}>24/7</span>
            <span className={styles.siaStatLabel}>disponível sempre que você precisar</span>
          </div>
          <div className={styles.siaStatDivider} aria-hidden="true" />
          <div className={styles.siaStat}>
            <span className={styles.siaStatNumber}>100%</span>
            <span className={styles.siaStatLabel}>focada em gestão de pessoas · não é IA genérica</span>
          </div>
          <div className={styles.siaStatDivider} aria-hidden="true" />
          <div className={styles.siaStat}>
            <span className={styles.siaStatNumber}>{SIA_ACTION_COUNT}</span>
            <span className={styles.siaStatLabel}>ações de IA pelo Smartleader, cobradas em créditos</span>
          </div>
        </div>
      </div>
    </div>
  );
}

const FEATURE_VARIANT_CLASS: Record<FeatureVisual, string> = {
  bi:         'featureVisualBi',
  code:       'featureVisualCode',
  realtime:   'featureVisualRealtime',
  monitor:    'featureVisualMonitor',
  security:   'featureVisualSecurity',
  sync:       'featureVisualSync',
  insight:    'featureVisualBi',
  game:       'featureVisualRealtime',
  assistant:  'featureVisualBi',
  shop:       'featureVisualMonitor',
  /* Pesquisas-specific gradients */
  builder:    'featureVisualBuilder',
  formats:    'featureVisualFormats',
  live:       'featureVisualLive',
  emojis:     'featureVisualEmojis',
  actionflow: 'featureVisualActionflow',
  anon:       'featureVisualAnon',
  /* Jornada-specific gradients */
  avatar:      'featureVisualAvatar',
  emblem:      'featureVisualEmblem',
  leaderboard: 'featureVisualLeaderboard',
  mission:     'featureVisualMission',
  level:       'featureVisualLevel',
  liveFeed:    'featureVisualLiveFeed',
  /* Marketplace-specific gradients */
  catalog:    'featureVisualCatalog',
  coin:       'featureVisualCoin',
  redemption: 'featureVisualRedemption',
  credits:    'featureVisualCredits',
  approval:   'featureVisualApproval',
  /* SIA-specific gradients */
  prompt:     'featureVisualPrompt',
  brain:      'featureVisualBrain',
  /* R&S-specific gradients */
  rsJobAi:    'featureVisualRsJobAi',
  rsStages:   'featureVisualRsStages',
  rsExam:     'featureVisualRsExam',
  rsReview:   'featureVisualRsReview',
  rsApply:    'featureVisualRsApply',
  rsFunnel:   'featureVisualRsFunnel',
  /* SmartBoarding-specific gradients */
  sbDocs:      'featureVisualSbDocs',
  sbSign:      'featureVisualSbSign',
  sbEsocial:   'featureVisualSbEsocial',
  sbChecklist: 'featureVisualSbChecklist',
  sbTrail:     'featureVisualSbTrail',
  sbFollowUp:  'featureVisualSbFollowUp',
};

function FeatureVisualArt({ visual }: { visual: FeatureVisual }) {
  switch (visual) {
    case 'bi':
      /* Animated bar chart — bars grow from bottom on hover */
      return (
        <svg className={styles.featureArt} viewBox="0 0 240 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          {/* axis */}
          <line x1="24" y1="100" x2="216" y2="100" stroke="currentColor" strokeWidth="1" opacity="0.15" />
          {/* bars */}
          <g className={styles.artBars}>
            <rect className={styles.artBar} x="40"  y="72" width="20" height="28" rx="2" opacity="0.35" />
            <rect className={styles.artBar} x="72"  y="58" width="20" height="42" rx="2" opacity="0.5" />
            <rect className={styles.artBar} x="104" y="40" width="20" height="60" rx="2" opacity="0.65" />
            <rect className={styles.artBar} x="136" y="28" width="20" height="72" rx="2" opacity="0.82" />
            <rect className={styles.artBar} x="168" y="18" width="20" height="82" rx="2" opacity="1" />
          </g>
          {/* trend dots */}
          <circle cx="50"  cy="72" r="2" fill="currentColor" opacity="0.9" />
          <circle cx="82"  cy="58" r="2" fill="currentColor" opacity="0.9" />
          <circle cx="114" cy="40" r="2" fill="currentColor" opacity="0.9" />
          <circle cx="146" cy="28" r="2" fill="currentColor" opacity="0.9" />
          <circle cx="178" cy="18" r="2.5" fill="currentColor" opacity="1" />
          {/* trend line (drawn on hover) */}
          <path
            className={styles.artTrend}
            d="M50 72 L82 58 L114 40 L146 28 L178 18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.7"
          />
        </svg>
      );
    case 'realtime':
      /* Continuous loop: spinner rotates (loading) → check + ATUALIZADO badge
         appears (confirms fresh data) → fades → restart.
         Visualizes "data is being refreshed and confirmed up-to-date". */
      return (
        <svg className={styles.featureArt} viewBox="0 0 240 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          {/* Background ring — always visible, faint, anchors the composition */}
          <circle cx="120" cy="48" r="22" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.2" />

          {/* Spinner group — rotates and is visible during loading phase */}
          <g className={styles.artSpinnerGroup}>
            <circle
              className={styles.artSpinnerArc}
              cx="120"
              cy="48"
              r="22"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeDasharray="32 110"
              strokeLinecap="round"
            />
          </g>

          {/* Check group — green circle with white check, appears at end of cycle */}
          <g className={styles.artCheckGroup}>
            <circle className={styles.artCheckCircle} cx="120" cy="48" r="22" />
            <path
              d="M108 49 L116 57 L132 41"
              fill="none"
              stroke="white"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* "UPDATE" pill below — appears with the check */}
          <g className={styles.artUpdatedBadge}>
            <rect x="86" y="84" width="68" height="20" rx="10" fill="currentColor" opacity="0.18" />
            <text
              x="120"
              y="98"
              textAnchor="middle"
              fill="currentColor"
              fontSize="9"
              fontWeight="700"
              letterSpacing="1.2"
              fontFamily="inherit"
              opacity="0.95"
            >
              UPDATE
            </text>
          </g>
        </svg>
      );
    case 'code':
      /* Terminal-style code lines — fade in left-to-right on hover */
      return (
        <svg className={styles.featureArt} viewBox="0 0 240 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          {/* prompt brackets */}
          <path d="M20 30 L12 40 L20 50" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M220 30 L228 40 L220 50" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.6" strokeLinecap="round" strokeLinejoin="round" />
          {/* code lines */}
          <g className={styles.artLines}>
            <rect className={styles.artLine} x="30" y="38"  width="90"  height="4" rx="2" opacity="0.5" />
            <rect className={styles.artLine} x="30" y="52"  width="130" height="4" rx="2" opacity="0.3" />
            <rect className={styles.artLine} x="42" y="66"  width="110" height="4" rx="2" opacity="0.35" />
            <rect className={styles.artLine} x="42" y="80"  width="70"  height="4" rx="2" opacity="0.45" />
            <rect className={styles.artLine} x="30" y="94"  width="50"  height="4" rx="2" opacity="0.55" />
          </g>
          {/* cursor */}
          <rect className={styles.artCursor} x="84" y="92" width="2" height="10" fill="currentColor" opacity="0.9" />
        </svg>
      );
    case 'monitor':
      /* Minimal: 7 bars growing from bottom, staggered.
         Uses "meet" (not slice) so the viewBox margins are preserved — bars
         don't get cropped/stretched to the card edges. */
      return (
        <svg className={styles.featureArt} viewBox="0 0 240 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          {/* 7 bars — generous inset, wider gaps, room to breathe */}
          <g className={styles.artMonitorBars} fill="currentColor">
            <rect x="50"  y="74"  width="12" height="22" rx="3" />
            <rect x="72"  y="62"  width="12" height="34" rx="3" />
            <rect x="94"  y="52"  width="12" height="44" rx="3" />
            <rect x="116" y="40"  width="12" height="56" rx="3" />
            <rect x="138" y="48"  width="12" height="48" rx="3" />
            <rect x="160" y="34"  width="12" height="62" rx="3" />
            <rect x="182" y="42"  width="12" height="54" rx="3" />
          </g>
        </svg>
      );
    case 'sync':
      /* Two systems with users flowing between — bi-directional sync */
      return (
        <svg className={styles.featureArt} viewBox="0 0 240 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          {/* Left system — payroll */}
          <rect x="28" y="30" width="62" height="60" rx="10" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.5" />
          <circle cx="46" cy="48" r="2.5" fill="currentColor" opacity="0.85" />
          <circle cx="58" cy="48" r="2.5" fill="currentColor" opacity="0.85" />
          <circle cx="70" cy="48" r="2.5" fill="currentColor" opacity="0.55" />
          <circle cx="46" cy="62" r="2.5" fill="currentColor" opacity="0.7" />
          <circle cx="58" cy="62" r="2.5" fill="currentColor" opacity="0.55" />
          <circle cx="46" cy="76" r="2.5" fill="currentColor" opacity="0.45" />
          {/* Right system — Smartleader */}
          <rect x="150" y="30" width="62" height="60" rx="10" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.5" />
          <circle cx="168" cy="48" r="2.5" fill="currentColor" opacity="0.85" />
          <circle cx="180" cy="48" r="2.5" fill="currentColor" opacity="0.85" />
          <circle cx="192" cy="48" r="2.5" fill="currentColor" opacity="0.85" />
          <circle cx="168" cy="62" r="2.5" fill="currentColor" opacity="0.7" />
          <circle cx="180" cy="62" r="2.5" fill="currentColor" opacity="0.7" />
          <circle cx="192" cy="62" r="2.5" fill="currentColor" opacity="0.55" />
          <circle cx="168" cy="76" r="2.5" fill="currentColor" opacity="0.6" />
          <circle cx="180" cy="76" r="2.5" fill="currentColor" opacity="0.45" />
          {/* Top arrow: payroll → Smartleader */}
          <path
            className={styles.artSyncArrowTop}
            d="M94 50 Q 120 34, 146 50"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.8"
          />
          <path d="M142 46 L148 50 L142 54" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.8" />
          {/* Bottom arrow: Smartleader → payroll (bidirectional sync) */}
          <path
            className={styles.artSyncArrowBottom}
            d="M146 74 Q 120 90, 94 74"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.55"
          />
          <path d="M98 70 L92 74 L98 78" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.55" />
          {/* Flying data dot (animated) */}
          <circle className={styles.artSyncDot} cx="94" cy="50" r="2.5" fill="currentColor" opacity="1" />
        </svg>
      );
    case 'security':
      /* Layered shield with lock — subtle pulse on hover */
      return (
        <svg className={styles.featureArt} viewBox="0 0 240 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          {/* outer glow ring */}
          <circle className={styles.artShieldGlow} cx="120" cy="60" r="44" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.15" strokeDasharray="2 4" />
          {/* shield outer */}
          <path
            className={styles.artShield}
            d="M120 20 L156 35 L156 62 Q 156 86 120 100 Q 84 86 84 62 L84 35 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            opacity="0.5"
          />
          {/* shield inner */}
          <path
            className={styles.artShield}
            d="M120 32 L146 43 L146 62 Q 146 80 120 92 Q 94 80 94 62 L94 43 Z"
            fill="currentColor"
            opacity="0.14"
          />
          {/* lock body */}
          <rect x="112" y="58" width="16" height="14" rx="2" fill="currentColor" opacity="0.9" />
          {/* lock shackle */}
          <path d="M115 58 L115 54 Q 115 48 120 48 Q 125 48 125 54 L125 58" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.9" strokeLinecap="round" />
          {/* keyhole */}
          <circle cx="120" cy="63" r="1.5" fill="currentColor" opacity="0.3" />
        </svg>
      );

    /* =========================================================
       PESQUISAS VISUALS — each animation reflects a real survey
       interaction (build, format, live response, benchmark,
       action plan, anonymity)
       ========================================================= */

    case 'builder':
      /* Three question types stack in: radio → scale → text with cursor */
      return (
        <svg className={styles.featureArt} viewBox="0 0 240 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          {/* Card 1 — Multi-choice (top) */}
          <g className={styles.artBuilderCard1}>
            <rect x="40" y="14" width="160" height="22" rx="5" fill="currentColor" opacity="0.12" />
            <circle cx="54" cy="25" r="3" fill="currentColor" opacity="0.85" />
            <circle cx="54" cy="25" r="1.5" fill="currentColor" opacity="0.4" />
            <rect x="64" y="22" width="46" height="6" rx="2" fill="currentColor" opacity="0.5" />
            <circle cx="120" cy="25" r="3" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.45" />
            <rect x="130" y="22" width="46" height="6" rx="2" fill="currentColor" opacity="0.3" />
          </g>
          {/* Card 2 — Scale (middle) */}
          <g className={styles.artBuilderCard2}>
            <rect x="40" y="49" width="160" height="22" rx="5" fill="currentColor" opacity="0.12" />
            <line x1="54" y1="60" x2="186" y2="60" stroke="currentColor" strokeWidth="1" opacity="0.35" />
            <circle cx="54" cy="60" r="2" fill="currentColor" opacity="0.4" />
            <circle cx="87" cy="60" r="2" fill="currentColor" opacity="0.4" />
            <circle cx="120" cy="60" r="4" fill="currentColor" opacity="0.9" />
            <circle cx="153" cy="60" r="2" fill="currentColor" opacity="0.4" />
            <circle cx="186" cy="60" r="2" fill="currentColor" opacity="0.4" />
          </g>
          {/* Card 3 — Text field (bottom) */}
          <g className={styles.artBuilderCard3}>
            <rect x="40" y="84" width="160" height="22" rx="5" fill="currentColor" opacity="0.12" />
            <rect x="54" y="92" width="72" height="6" rx="2" fill="currentColor" opacity="0.5" />
            <rect className={styles.artBuilderCursor} x="128" y="91" width="1.5" height="8" fill="currentColor" opacity="0.95" />
          </g>
        </svg>
      );

    case 'formats':
      /* 4 survey types in a 2x2 grid — each glows in rotation */
      return (
        <svg className={styles.featureArt} viewBox="0 0 240 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          {/* Clima (top-left) */}
          <g className={styles.artFormatCard1}>
            <rect x="38" y="16" width="78" height="36" rx="6" fill="currentColor" opacity="0.14" />
            <circle cx="52" cy="34" r="6" fill="currentColor" opacity="0.9" />
            <path d="M52 30 L52 38 M48 34 L56 34" stroke="white" strokeWidth="1.2" strokeLinecap="round" />
            <rect x="64" y="28" width="42" height="4" rx="1.5" fill="currentColor" opacity="0.55" />
            <rect x="64" y="36" width="28" height="4" rx="1.5" fill="currentColor" opacity="0.4" />
          </g>
          {/* Pulse (top-right) */}
          <g className={styles.artFormatCard2}>
            <rect x="124" y="16" width="78" height="36" rx="6" fill="currentColor" opacity="0.14" />
            <circle cx="138" cy="34" r="6" fill="currentColor" opacity="0.9" />
            <path d="M132 34 L136 34 L138 30 L140 38 L142 34 L146 34" stroke="white" strokeWidth="1.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="150" y="28" width="42" height="4" rx="1.5" fill="currentColor" opacity="0.55" />
            <rect x="150" y="36" width="34" height="4" rx="1.5" fill="currentColor" opacity="0.4" />
          </g>
          {/* e-NPS (bottom-left) */}
          <g className={styles.artFormatCard3}>
            <rect x="38" y="62" width="78" height="36" rx="6" fill="currentColor" opacity="0.14" />
            <circle cx="52" cy="80" r="6" fill="currentColor" opacity="0.9" />
            <path d="M49 76 L52 82 L55 76" stroke="white" strokeWidth="1.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="64" y="74" width="42" height="4" rx="1.5" fill="currentColor" opacity="0.55" />
            <rect x="64" y="82" width="24" height="4" rx="1.5" fill="currentColor" opacity="0.4" />
          </g>
          {/* Psicossocial (bottom-right) */}
          <g className={styles.artFormatCard4}>
            <rect x="124" y="62" width="78" height="36" rx="6" fill="currentColor" opacity="0.14" />
            <circle cx="138" cy="80" r="6" fill="currentColor" opacity="0.9" />
            <circle cx="136.5" cy="78.5" r="0.9" fill="white" />
            <circle cx="139.5" cy="78.5" r="0.9" fill="white" />
            <path d="M135 82 Q 138 84 141 82" stroke="white" strokeWidth="1" fill="none" strokeLinecap="round" />
            <rect x="150" y="74" width="42" height="4" rx="1.5" fill="currentColor" opacity="0.55" />
            <rect x="150" y="82" width="30" height="4" rx="1.5" fill="currentColor" opacity="0.4" />
          </g>
        </svg>
      );

    case 'live':
      /* Counter ticking up with pulse ring + floating +1 */
      return (
        <svg className={styles.featureArt} viewBox="0 0 240 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          {/* Outer pulse rings (animated expand+fade) */}
          <circle className={styles.artLiveRing1} cx="120" cy="60" r="30" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.6" />
          <circle className={styles.artLiveRing2} cx="120" cy="60" r="30" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.4" />
          {/* Inner solid circle */}
          <circle cx="120" cy="60" r="28" fill="currentColor" opacity="0.2" />
          <circle cx="120" cy="60" r="28" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.7" />
          {/* Counter number */}
          <text x="120" y="64" textAnchor="middle" fontSize="20" fontWeight="700" fill="currentColor" fontFamily="inherit">247</text>
          {/* Floating +1 */}
          <g className={styles.artLivePlusOne}>
            <rect x="152" y="42" width="24" height="14" rx="7" fill="currentColor" opacity="0.22" />
            <text x="164" y="52" textAnchor="middle" fontSize="9" fontWeight="700" fill="currentColor" fontFamily="inherit">+1</text>
          </g>
          {/* AO VIVO badge */}
          <g>
            <rect x="96" y="96" width="48" height="14" rx="7" fill="currentColor" opacity="0.18" />
            <circle className={styles.artLiveDot} cx="106" cy="103" r="2.5" fill="currentColor" />
            <text x="130" y="106" textAnchor="middle" fontSize="8" fontWeight="700" letterSpacing="0.8" fill="currentColor" fontFamily="inherit">AO VIVO</text>
          </g>
        </svg>
      );

    case 'emojis':
      /* 5 emoji faces on a scale, bouncing in a wave. Middle one is selected
         (larger, with a pulsing ring). Simulates the scale respondents use
         to pick a sentiment. */
      return (
        <svg className={styles.featureArt} viewBox="0 0 240 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          {/* Connector line under all emojis */}
          <line x1="28" y1="68" x2="212" y2="68" stroke="currentColor" strokeWidth="1.2" opacity="0.25" strokeLinecap="round" />

          {/* Emoji 1 — sad */}
          <g className={styles.artEmoji1}>
            <circle cx="36" cy="60" r="16" fill="currentColor" opacity="0.22" />
            <circle cx="36" cy="60" r="15" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.35" />
            <circle cx="31" cy="57" r="1.4" fill="currentColor" opacity="0.95" />
            <circle cx="41" cy="57" r="1.4" fill="currentColor" opacity="0.95" />
            <path d="M30 67 Q 36 62 42 67" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity="0.95" />
          </g>

          {/* Emoji 2 — neutral */}
          <g className={styles.artEmoji2}>
            <circle cx="78" cy="60" r="16" fill="currentColor" opacity="0.22" />
            <circle cx="78" cy="60" r="15" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.35" />
            <circle cx="73" cy="57" r="1.4" fill="currentColor" opacity="0.95" />
            <circle cx="83" cy="57" r="1.4" fill="currentColor" opacity="0.95" />
            <line x1="72" y1="66" x2="84" y2="66" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity="0.95" />
          </g>

          {/* Emoji 3 — slightly happy (selected, larger + pulse ring) */}
          <g className={styles.artEmoji3}>
            <circle className={styles.artEmojiPulseRing} cx="120" cy="60" r="22" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.5" />
            <circle cx="120" cy="60" r="20" fill="currentColor" opacity="0.95" />
            <circle cx="114" cy="56" r="1.8" fill="white" />
            <circle cx="126" cy="56" r="1.8" fill="white" />
            <path d="M112 64 Q 120 72 128 64" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
          </g>

          {/* Emoji 4 — happy */}
          <g className={styles.artEmoji4}>
            <circle cx="162" cy="60" r="16" fill="currentColor" opacity="0.22" />
            <circle cx="162" cy="60" r="15" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.35" />
            <path d="M156 55 Q 158 52 160 55" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.95" />
            <path d="M164 55 Q 166 52 168 55" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.95" />
            <path d="M155 64 Q 162 71 169 64" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.95" />
          </g>

          {/* Emoji 5 — excited (stars) */}
          <g className={styles.artEmoji5}>
            <circle cx="204" cy="60" r="16" fill="currentColor" opacity="0.22" />
            <circle cx="204" cy="60" r="15" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.35" />
            {/* Left star eye */}
            <path d="M198 56 L199 54 L200 56 L202 56.5 L200.5 58 L201 60 L199 59 L197 60 L197.5 58 L196 56.5 Z" fill="currentColor" opacity="0.95" />
            {/* Right star eye */}
            <path d="M208 56 L209 54 L210 56 L212 56.5 L210.5 58 L211 60 L209 59 L207 60 L207.5 58 L206 56.5 Z" fill="currentColor" opacity="0.95" />
            {/* Big smile */}
            <path d="M196 63 Q 204 72 212 63" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.95" />
            <path d="M196 63 L212 63" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.55" />
          </g>

          {/* Bottom scale labels */}
          <text x="36"  y="96" textAnchor="middle" fontSize="7" fontWeight="600" fill="currentColor" opacity="0.55" fontFamily="inherit">1</text>
          <text x="78"  y="96" textAnchor="middle" fontSize="7" fontWeight="600" fill="currentColor" opacity="0.55" fontFamily="inherit">2</text>
          <text x="120" y="96" textAnchor="middle" fontSize="7" fontWeight="700" fill="currentColor" opacity="0.9"  fontFamily="inherit">3</text>
          <text x="162" y="96" textAnchor="middle" fontSize="7" fontWeight="600" fill="currentColor" opacity="0.55" fontFamily="inherit">4</text>
          <text x="204" y="96" textAnchor="middle" fontSize="7" fontWeight="600" fill="currentColor" opacity="0.55" fontFamily="inherit">5</text>
        </svg>
      );

    case 'actionflow':
      /* Survey result card → arrow draws → action card with checkbox */
      return (
        <svg className={styles.featureArt} viewBox="0 0 240 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          {/* Left: result card with alert */}
          <g>
            <rect x="20" y="32" width="76" height="56" rx="8" fill="currentColor" opacity="0.16" />
            {/* score bar */}
            <rect x="30" y="46" width="56" height="6" rx="3" fill="currentColor" opacity="0.25" />
            <rect x="30" y="46" width="36" height="6" rx="3" fill="currentColor" opacity="0.9" />
            {/* labels */}
            <rect x="30" y="58" width="40" height="4" rx="1.5" fill="currentColor" opacity="0.4" />
            <rect x="30" y="66" width="30" height="4" rx="1.5" fill="currentColor" opacity="0.3" />
            {/* alert marker */}
            <circle cx="86" cy="40" r="7" fill="currentColor" opacity="1" />
            <text x="86" y="43.5" textAnchor="middle" fontSize="9" fontWeight="700" fill="white" fontFamily="inherit">!</text>
          </g>

          {/* Arrow draws on hover */}
          <path
            className={styles.artActionArrow}
            d="M102 60 L138 60"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.8"
          />
          <path className={styles.artActionArrowHead} d="M134 56 L140 60 L134 64" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.8" />

          {/* Right: action card with checkboxes + avatar */}
          <g className={styles.artActionCard}>
            <rect x="144" y="32" width="76" height="56" rx="8" fill="currentColor" opacity="0.2" />
            {/* Title line */}
            <rect x="154" y="42" width="56" height="5" rx="2" fill="currentColor" opacity="0.7" />
            {/* Checkbox 1 */}
            <rect x="154" y="54" width="7" height="7" rx="1.5" fill="currentColor" opacity="0.9" />
            <path d="M156 58 L158 60 L162 56" stroke="white" strokeWidth="1.3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="164" y="56" width="36" height="3" rx="1" fill="currentColor" opacity="0.55" />
            {/* Checkbox 2 */}
            <rect x="154" y="66" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.55" />
            <rect x="164" y="68" width="32" height="3" rx="1" fill="currentColor" opacity="0.45" />
            {/* Avatar */}
            <circle cx="158" cy="80" r="4" fill="currentColor" opacity="0.85" />
            <rect x="166" y="78" width="30" height="4" rx="1.5" fill="currentColor" opacity="0.5" />
          </g>
        </svg>
      );

    case 'anon':
      /* Row of distinct avatars → flow → aggregated shield with lock */
      return (
        <svg className={styles.featureArt} viewBox="0 0 240 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          {/* Left: 5 distinct respondent avatars */}
          <g className={styles.artAnonAvatars}>
            <circle cx="26" cy="60" r="8" fill="currentColor" opacity="0.9" />
            <circle cx="26" cy="58" r="2.2" fill="white" opacity="0.8" />
            <path d="M20 68 Q 26 62 32 68" fill="white" opacity="0.4" />

            <circle cx="50" cy="60" r="8" fill="currentColor" opacity="0.7" />
            <circle cx="50" cy="58" r="2.2" fill="white" opacity="0.8" />
            <path d="M44 68 Q 50 62 56 68" fill="white" opacity="0.4" />

            <circle cx="74" cy="60" r="8" fill="currentColor" opacity="0.85" />
            <circle cx="74" cy="58" r="2.2" fill="white" opacity="0.8" />
            <path d="M68 68 Q 74 62 80 68" fill="white" opacity="0.4" />

            <circle cx="98" cy="60" r="8" fill="currentColor" opacity="0.6" />
            <circle cx="98" cy="58" r="2.2" fill="white" opacity="0.8" />
            <path d="M92 68 Q 98 62 104 68" fill="white" opacity="0.4" />

            <circle cx="122" cy="60" r="8" fill="currentColor" opacity="0.8" />
            <circle cx="122" cy="58" r="2.2" fill="white" opacity="0.8" />
            <path d="M116 68 Q 122 62 128 68" fill="white" opacity="0.4" />
          </g>

          {/* Flow particles (data moving right) */}
          <g className={styles.artAnonFlow}>
            <circle cx="140" cy="60" r="2" fill="currentColor" opacity="0.7" />
            <circle cx="150" cy="58" r="1.5" fill="currentColor" opacity="0.55" />
            <circle cx="160" cy="62" r="2" fill="currentColor" opacity="0.7" />
          </g>

          {/* Right: aggregated shield with lock */}
          <g>
            <circle cx="192" cy="60" r="22" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.25" strokeDasharray="2 3" className={styles.artAnonPulse} />
            <path d="M192 40 L208 46 L208 62 Q 208 74 192 82 Q 176 74 176 62 L176 46 Z" fill="currentColor" opacity="0.22" />
            <path d="M192 40 L208 46 L208 62 Q 208 74 192 82 Q 176 74 176 62 L176 46 Z" fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.6" />
            {/* Lock body */}
            <rect x="186" y="58" width="12" height="10" rx="1.5" fill="currentColor" opacity="0.95" />
            <path d="M188 58 L188 55 Q 188 51 192 51 Q 196 51 196 55 L196 58" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.95" strokeLinecap="round" />
          </g>
        </svg>
      );

    case 'avatar':
      /* Real Figma 3D avatars · central astronauta (avatar-06) + 4 orbital characters */
      return (
        <svg className={styles.featureArt} viewBox="0 0 240 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <defs>
            <clipPath id="javCenter"><circle cx="120" cy="60" r="24" /></clipPath>
            <clipPath id="javL"><circle cx="68" cy="60" r="13" /></clipPath>
            <clipPath id="javR"><circle cx="172" cy="60" r="13" /></clipPath>
            <clipPath id="javT"><circle cx="120" cy="14" r="11" /></clipPath>
            <clipPath id="javB"><circle cx="120" cy="106" r="11" /></clipPath>
          </defs>
          {/* Orbit ring */}
          <circle cx="120" cy="60" r="44" fill="none" stroke="currentColor" strokeWidth="0.8" opacity="0.2" strokeDasharray="2 3" />
          {/* Central · astronauta */}
          <circle cx="120" cy="60" r="26" fill="rgba(0,0,0,0.35)" />
          <image href="/assets/images/smartapps/jornada/avatars/avatar-06.png" x="96" y="36" width="48" height="48" clipPath="url(#javCenter)" />
          {/* 4 orbital · Brad, Adam, Cameron, mage */}
          <circle cx="68"  cy="60" r="14" fill="rgba(0,0,0,0.3)" />
          <image href="/assets/images/smartapps/jornada/avatars/avatar-20.png" x="55"  y="47" width="26" height="26" clipPath="url(#javL)" />
          <circle cx="172" cy="60" r="14" fill="rgba(0,0,0,0.3)" />
          <image href="/assets/images/smartapps/jornada/avatars/avatar-22.png" x="159" y="47" width="26" height="26" clipPath="url(#javR)" />
          <circle cx="120" cy="14" r="12" fill="rgba(0,0,0,0.3)" />
          <image href="/assets/images/smartapps/jornada/avatars/avatar-17.png" x="108" y="2"  width="24" height="24" clipPath="url(#javT)" />
          <circle cx="120" cy="106" r="12" fill="rgba(0,0,0,0.3)" />
          <image href="/assets/images/smartapps/jornada/avatars/avatar-12.png" x="108" y="94" width="24" height="24" clipPath="url(#javB)" />
          {/* Selector ring · highlight on the main avatar */}
          <circle cx="120" cy="60" r="28" fill="none" stroke="currentColor" strokeWidth="1.8" opacity="0.95" />
        </svg>
      );

    case 'emblem':
      /* Collection · 3 far-back emblems (small, faded, slow drift) + 2 mid-back emblems + trophy hero. Depth layered from furthest to closest. */
      return (
        <svg className={styles.featureArt} viewBox="0 0 240 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          {/* Far back · crown · lower-left · smallest + most faded */}
          <text x="20" y="100" textAnchor="middle" dominantBaseline="central" fontSize="14" opacity="0.35" className={styles.jornadaEmblemFarBack1}>👑</text>

          {/* Far back · star · upper right-of-center */}
          <text x="170" y="18" textAnchor="middle" dominantBaseline="central" fontSize="16" opacity="0.4" className={styles.jornadaEmblemFarBack2}>⭐</text>

          {/* Far back · target · far-right mid */}
          <text x="222" y="50" textAnchor="middle" dominantBaseline="central" fontSize="18" opacity="0.45" className={styles.jornadaEmblemFarBack3}>🎯</text>

          {/* Mid back-left · sports medal · small floating emblem in upper-left */}
          <text x="42" y="32" textAnchor="middle" dominantBaseline="central" fontSize="24" opacity="0.8" className={styles.jornadaEmblemBackLeft}>🏅</text>

          {/* Mid back-right · diamond · small floating emblem in lower-right */}
          <text x="200" y="92" textAnchor="middle" dominantBaseline="central" fontSize="22" opacity="0.8" className={styles.jornadaEmblemBackRight}>💎</text>

          {/* Front · trophy · hero emblem */}
          <text x="120" y="64" textAnchor="middle" dominantBaseline="central" fontSize="58" className={styles.jornadaEmblemFront}>🏆</text>
        </svg>
      );

    case 'leaderboard':
      /* Podium with 3 bars + real character avatars on top + floating crown */
      return (
        <svg className={styles.featureArt} viewBox="0 0 240 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <defs>
            <clipPath id="jlb3"><circle cx="71"  cy="56" r="10" /></clipPath>
            <clipPath id="jlb1"><circle cx="120" cy="28" r="11" /></clipPath>
            <clipPath id="jlb2"><circle cx="169" cy="44" r="10" /></clipPath>
          </defs>
          {/* Baseline */}
          <line x1="30" y1="100" x2="210" y2="100" stroke="currentColor" strokeWidth="1" opacity="0.2" />
          {/* 3rd place bar + Adam Sandler (avatar-22) */}
          <rect x="54" y="70" width="34" height="30" rx="3" fill="currentColor" opacity="0.55" className={styles.jornadaPodiumBar3} style={{ transformOrigin: 'center bottom' }} />
          <text x="71" y="89" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0b0516">3</text>
          <g className={styles.jornadaPodiumAvatar3}>
            <circle cx="71" cy="56" r="11" fill="#0b0516" />
            <image href="/assets/images/smartapps/jornada/avatars/avatar-22.png" x="60" y="45" width="22" height="22" clipPath="url(#jlb3)" />
          </g>
          {/* 1st place bar (center, tallest) + Angelina (avatar-03) */}
          <rect x="103" y="42" width="34" height="58" rx="3" fill="currentColor" opacity="0.95" className={styles.jornadaPodiumBar1} style={{ transformOrigin: 'center bottom' }} />
          <text x="120" y="76" textAnchor="middle" fontSize="16" fontWeight="800" fill="#0b0516">1</text>
          <g className={styles.jornadaPodiumAvatar1}>
            <circle cx="120" cy="28" r="12" fill="#0b0516" />
            <image href="/assets/images/smartapps/jornada/avatars/avatar-03.png" x="108" y="16" width="24" height="24" clipPath="url(#jlb1)" />
          </g>
          {/* Floating crown above 1st place */}
          <g className={styles.jornadaPodiumCrown} style={{ transformOrigin: '120px 14px' }}>
            <path d="M108 16 L113 8 L117 14 L120 6 L123 14 L127 8 L132 16 Z" fill="#fbbf24" />
            <path d="M108 16 L132 16 L131 20 L109 20 Z" fill="#fbbf24" />
          </g>
          {/* 2nd place bar + Cameron (avatar-17) */}
          <rect x="152" y="58" width="34" height="42" rx="3" fill="currentColor" opacity="0.72" className={styles.jornadaPodiumBar2} style={{ transformOrigin: 'center bottom' }} />
          <text x="169" y="84" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0b0516">2</text>
          <g className={styles.jornadaPodiumAvatar2}>
            <circle cx="169" cy="44" r="11" fill="#0b0516" />
            <image href="/assets/images/smartapps/jornada/avatars/avatar-17.png" x="158" y="33" width="22" height="22" clipPath="url(#jlb2)" />
          </g>
        </svg>
      );

    case 'mission':
      /* 3 mission rows with real avatars + staged progress fill */
      return (
        <svg className={styles.featureArt} viewBox="0 0 240 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <defs>
            <clipPath id="jmAv1"><circle cx="34" cy="27" r="10" /></clipPath>
            <clipPath id="jmAv2"><circle cx="34" cy="60" r="10" /></clipPath>
            <clipPath id="jmAv3"><circle cx="34" cy="93" r="10" /></clipPath>
          </defs>

          {/* Row 1 · Angelina · 100% complete */}
          <g>
            <rect x="20" y="16" width="200" height="22" rx="4" fill="currentColor" opacity="0.14" />
            <rect x="48" y="16" width="172" height="22" rx="4" fill="#22c55e" opacity="0.85" className={styles.jornadaMissionFill1} style={{ transformOrigin: 'left center' }} />
            <circle cx="34" cy="27" r="11" fill="#0b0516" />
            <image href="/assets/images/smartapps/jornada/avatars/avatar-03.png" x="23" y="16" width="22" height="22" clipPath="url(#jmAv1)" className={styles.jornadaMissionAvatar1} style={{ transformOrigin: '34px 27px' }} />
            <rect x="56" y="22" width="60" height="4" rx="2" fill="white" opacity="0.9" />
            <rect x="56" y="29" width="42" height="3" rx="1.5" fill="white" opacity="0.55" />
          </g>

          {/* Row 2 · Brad · 60% */}
          <g>
            <rect x="20" y="49" width="200" height="22" rx="4" fill="currentColor" opacity="0.14" />
            <rect x="48" y="49" width="92" height="22" rx="4" fill="#a855f7" opacity="0.85" className={styles.jornadaMissionFill2} style={{ transformOrigin: 'left center' }} />
            <circle cx="34" cy="60" r="11" fill="#0b0516" />
            <image href="/assets/images/smartapps/jornada/avatars/avatar-20.png" x="23" y="49" width="22" height="22" clipPath="url(#jmAv2)" className={styles.jornadaMissionAvatar2} style={{ transformOrigin: '34px 60px' }} />
            <rect x="56" y="55" width="70" height="4" rx="2" fill="white" opacity="0.9" />
            <rect x="56" y="62" width="48" height="3" rx="1.5" fill="white" opacity="0.55" />
          </g>

          {/* Row 3 · Adam · 15% just starting */}
          <g>
            <rect x="20" y="82" width="200" height="22" rx="4" fill="currentColor" opacity="0.14" />
            <rect x="48" y="82" width="26" height="22" rx="4" fill="#ec4899" opacity="0.75" className={styles.jornadaMissionFill3} style={{ transformOrigin: 'left center' }} />
            <circle cx="34" cy="93" r="11" fill="#0b0516" />
            <image href="/assets/images/smartapps/jornada/avatars/avatar-22.png" x="23" y="82" width="22" height="22" clipPath="url(#jmAv3)" className={styles.jornadaMissionAvatar3} style={{ transformOrigin: '34px 93px' }} />
            <rect x="56" y="88" width="52" height="4" rx="2" fill="white" opacity="0.55" />
            <rect x="56" y="95" width="36" height="3" rx="1.5" fill="white" opacity="0.3" />
          </g>
        </svg>
      );

    case 'level':
      /* Minimal · hex LVL 5 on left + big SmartCoin on right with +65 floating above */
      return (
        <svg className={styles.featureArt} viewBox="0 0 240 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          {/* Halo glow behind hex */}
          <circle cx="70" cy="60" r="46" fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.4" className={styles.jornadaLevelHalo} />

          {/* Hex LVL 5 · left */}
          <g className={styles.jornadaLevelHex} style={{ transformOrigin: '70px 60px' }}>
            <polygon points="70,20 104,40 104,80 70,100 36,80 36,40" fill="rgba(0, 0, 0, 0.35)" />
            <polygon points="70,20 104,40 104,80 70,100 36,80 36,40" fill="none" stroke="currentColor" strokeWidth="2.2" />
            <text x="70" y="52" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor" letterSpacing="0.14em">LVL</text>
            <text x="70" y="86" textAnchor="middle" fontSize="36" fontWeight="800" fill="#ffffff">5</text>
          </g>

          {/* Coin · right · 🪙 emoji matching the gameCallout aesthetic */}
          <text x="180" y="64" textAnchor="middle" dominantBaseline="central" fontSize="64" className={styles.jornadaLevelCoin} style={{ transformOrigin: '180px 64px' }}>🪙</text>

          {/* +65 floating label above coin · white for clean contrast on magenta bg */}
          <text x="180" y="20" textAnchor="middle" fontSize="20" fontWeight="800" fill="#ffffff">+65</text>
        </svg>
      );

    case 'liveFeed':
      /* Live achievements feed · 3 stacked cards with real avatars + emblems, top card has NEW pulse, cards stagger-slide in */
      return (
        <svg className={styles.featureArt} viewBox="0 0 240 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <defs>
            <clipPath id="jfA1"><circle cx="24" cy="24" r="10" /></clipPath>
            <clipPath id="jfA2"><circle cx="24" cy="60" r="10" /></clipPath>
            <clipPath id="jfA3"><circle cx="24" cy="96" r="10" /></clipPath>
          </defs>

          {/* Card 1 · Angelina desbloqueou emblema dourado · NEW */}
          <g className={styles.jornadaFeedCard1}>
            <rect x="8" y="10" width="224" height="28" rx="6" fill="rgba(168, 85, 247, 0.12)" stroke="rgba(168, 85, 247, 0.35)" />
            {/* Avatar */}
            <circle cx="24" cy="24" r="11" fill="#0b0516" />
            <image href="/assets/images/smartapps/jornada/avatars/avatar-03.png" x="14" y="14" width="20" height="20" clipPath="url(#jfA1)" />
            {/* Name + action bars */}
            <rect x="42" y="16" width="54" height="3.5" rx="1.5" fill="currentColor" opacity="0.9" />
            <rect x="42" y="23" width="92" height="3" rx="1.5" fill="currentColor" opacity="0.45" />
            {/* Emblem · trophy · single clear emoji */}
            <text x="184" y="24" textAnchor="middle" dominantBaseline="central" fontSize="22">🏆</text>
          </g>

          {/* Card 2 · Brad desbloqueou emblema azul · meio */}
          <g className={styles.jornadaFeedCard2}>
            <rect x="8" y="46" width="224" height="28" rx="6" fill="rgba(168, 85, 247, 0.06)" stroke="rgba(168, 85, 247, 0.2)" />
            <circle cx="24" cy="60" r="11" fill="#0b0516" />
            <image href="/assets/images/smartapps/jornada/avatars/avatar-20.png" x="14" y="50" width="20" height="20" clipPath="url(#jfA2)" />
            <rect x="42" y="52" width="48" height="3.5" rx="1.5" fill="currentColor" opacity="0.8" />
            <rect x="42" y="59" width="86" height="3" rx="1.5" fill="currentColor" opacity="0.4" />
            {/* Emblem · military medal · single clear emoji */}
            <text x="184" y="60" textAnchor="middle" dominantBaseline="central" fontSize="22">🎖️</text>
          </g>

          {/* Card 3 · Cameron desbloqueou emblema rosa · fade out */}
          <g className={styles.jornadaFeedCard3}>
            <rect x="8" y="82" width="224" height="28" rx="6" fill="rgba(168, 85, 247, 0.04)" stroke="rgba(168, 85, 247, 0.15)" />
            <circle cx="24" cy="96" r="11" fill="#0b0516" />
            <image href="/assets/images/smartapps/jornada/avatars/avatar-17.png" x="14" y="86" width="20" height="20" clipPath="url(#jfA3)" />
            <rect x="42" y="88" width="62" height="3.5" rx="1.5" fill="currentColor" opacity="0.7" />
            <rect x="42" y="95" width="78" height="3" rx="1.5" fill="currentColor" opacity="0.35" />
            {/* Emblem · diamond · single clear emoji */}
            <text x="184" y="96" textAnchor="middle" dominantBaseline="central" fontSize="22">💎</text>
          </g>
        </svg>
      );

    case 'catalog':
      /* Marketplace catalog · 3×2 grid of 6 distinct product cards with
         unique icons per category (curso · headset · presente · day off ·
         camiseta · ingresso). Featured center card pulses. Row pair has
         subtle counter-drift for depth. */
      return (
        <svg className={styles.featureArt} viewBox="0 0 240 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <defs>
            <linearGradient id="catgPurple" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#8b5cf6" /><stop offset="1" stopColor="#6d28d9" />
            </linearGradient>
            <linearGradient id="catgBlue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#60a5fa" /><stop offset="1" stopColor="#1e3a8a" />
            </linearGradient>
            <linearGradient id="catgOrange" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fb923c" /><stop offset="1" stopColor="#c2410c" />
            </linearGradient>
            <linearGradient id="catgTeal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#5eead4" /><stop offset="1" stopColor="#0f766e" />
            </linearGradient>
            <linearGradient id="catgPink" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f9a8d4" /><stop offset="1" stopColor="#be185d" />
            </linearGradient>
            <linearGradient id="catgGold" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fde68a" /><stop offset="1" stopColor="#b45309" />
            </linearGradient>
          </defs>

          {/* ROW 1 */}
          <g className={styles.marketCatalogRow1}>
            {/* Card 1 · Voucher de Curso (purple) */}
            <g>
              <rect x="15" y="12" width="66" height="46" rx="5" fill="currentColor" opacity="0.06" />
              <rect x="15" y="12" width="66" height="46" rx="5" fill="none" stroke="currentColor" strokeWidth="0.7" opacity="0.22" />
              <rect x="18" y="15" width="60" height="24" rx="3" fill="url(#catgPurple)" />
              {/* Certificate icon */}
              <rect x="38" y="20" width="20" height="12" rx="1.2" fill="#ffffff" opacity="0.95" />
              <line x1="41" y1="24" x2="55" y2="24" stroke="#6d28d9" strokeWidth="0.8" strokeLinecap="round" />
              <line x1="41" y1="27" x2="52" y2="27" stroke="#6d28d9" strokeWidth="0.6" strokeLinecap="round" opacity="0.7" />
              <circle cx="48" cy="34" r="2" fill="#fde68a" stroke="#f9a825" strokeWidth="0.4" />
              <path d="M46 35 L 45 38 L 48 37 L 51 38 L 50 35" fill="#f9a825" />
              {/* Price bar */}
              <rect x="20" y="43" width="28" height="2.5" rx="1.2" fill="currentColor" opacity="0.55" />
              <circle cx="23" cy="52" r="2.6" fill="#f9a825" />
              <text x="28.5" y="54.5" fontSize="7" fontWeight="800" fill="currentColor" opacity="0.95">500</text>
              <text x="46" y="54.5" fontSize="5.5" fontWeight="600" fill="currentColor" opacity="0.5">SC</text>
            </g>

            {/* Card 2 · Headset · FEATURED (pulse) */}
            <g className={styles.marketCatalogFeatured} style={{ transformOrigin: '120px 35px' }}>
              <rect x="87" y="10" width="66" height="48" rx="5" fill="rgba(23, 178, 106, 0.1)" stroke="rgba(23, 178, 106, 0.55)" strokeWidth="1" />
              <rect x="90" y="13" width="60" height="24" rx="3" fill="url(#catgBlue)" />
              {/* Headset icon */}
              <path d="M110 22 Q 120 15 130 22" fill="none" stroke="#7dd3fc" strokeWidth="1.3" strokeLinecap="round" />
              <rect x="107" y="21" width="6" height="9" rx="2" fill="#0f172a" stroke="#7dd3fc" strokeWidth="0.6" />
              <rect x="127" y="21" width="6" height="9" rx="2" fill="#0f172a" stroke="#7dd3fc" strokeWidth="0.6" />
              <rect x="108" y="23" width="4" height="5" rx="1" fill="#475569" />
              <rect x="128" y="23" width="4" height="5" rx="1" fill="#475569" />
              <path d="M112 30 Q 115 34 120 34" fill="none" stroke="#7dd3fc" strokeWidth="0.9" strokeLinecap="round" />
              <circle cx="120" cy="34" r="1.2" fill="#7dd3fc" />
              {/* PRO badge */}
              <rect x="138" y="13" width="14" height="7" rx="3.5" fill="#f9a825" />
              <text x="145" y="18.5" textAnchor="middle" fontSize="4.5" fontWeight="800" fill="#0b0516" letterSpacing="0.3">PRO</text>
              {/* Price bar */}
              <rect x="92" y="42" width="32" height="2.5" rx="1.2" fill="currentColor" opacity="0.6" />
              <circle cx="95" cy="52" r="2.6" fill="#f9a825" />
              <text x="100.5" y="54.5" fontSize="7" fontWeight="800" fill="currentColor">1.200</text>
              <text x="127" y="54.5" fontSize="5.5" fontWeight="600" fill="currentColor" opacity="0.55">SC</text>
            </g>

            {/* Card 3 · Presente · Gift Box (orange) */}
            <g>
              <rect x="159" y="12" width="66" height="46" rx="5" fill="currentColor" opacity="0.06" />
              <rect x="159" y="12" width="66" height="46" rx="5" fill="none" stroke="currentColor" strokeWidth="0.7" opacity="0.22" />
              <rect x="162" y="15" width="60" height="24" rx="3" fill="url(#catgOrange)" />
              {/* Gift box */}
              <rect x="184" y="24" width="16" height="11" rx="0.5" fill="#ffffff" opacity="0.95" />
              <rect x="184" y="20" width="16" height="4" rx="0.5" fill="#fde68a" />
              <line x1="192" y1="20" x2="192" y2="35" stroke="#b45309" strokeWidth="0.8" />
              {/* Ribbon knot */}
              <path d="M188 20 Q 192 17 196 20 Q 192 18 188 20 Z" fill="#f9a825" />
              {/* Price */}
              <rect x="164" y="43" width="30" height="2.5" rx="1.2" fill="currentColor" opacity="0.55" />
              <circle cx="167" cy="52" r="2.6" fill="#f9a825" />
              <text x="172.5" y="54.5" fontSize="7" fontWeight="800" fill="currentColor" opacity="0.95">250</text>
              <text x="189" y="54.5" fontSize="5.5" fontWeight="600" fill="currentColor" opacity="0.5">SC</text>
            </g>
          </g>

          {/* ROW 2 */}
          <g className={styles.marketCatalogRow2}>
            {/* Card 4 · Day Off (teal) */}
            <g>
              <rect x="15" y="64" width="66" height="46" rx="5" fill="currentColor" opacity="0.06" />
              <rect x="15" y="64" width="66" height="46" rx="5" fill="none" stroke="currentColor" strokeWidth="0.7" opacity="0.22" />
              <rect x="18" y="67" width="60" height="24" rx="3" fill="url(#catgTeal)" />
              {/* Calendar */}
              <rect x="40" y="73" width="16" height="13" rx="1" fill="#ffffff" />
              <rect x="40" y="73" width="16" height="3.5" rx="1" fill="#0f766e" />
              <line x1="44" y1="72" x2="44" y2="76" stroke="#0f766e" strokeWidth="0.7" strokeLinecap="round" />
              <line x1="52" y1="72" x2="52" y2="76" stroke="#0f766e" strokeWidth="0.7" strokeLinecap="round" />
              <path d="M43 82 L 47 85 L 53 78" fill="none" stroke="#16a34a" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="65" cy="78" r="1.8" fill="#fbbf24" />
              {/* Price */}
              <rect x="20" y="95" width="28" height="2.5" rx="1.2" fill="currentColor" opacity="0.55" />
              <circle cx="23" cy="104" r="2.6" fill="#f9a825" />
              <text x="28.5" y="106.5" fontSize="7" fontWeight="800" fill="currentColor" opacity="0.95">800</text>
              <text x="46" y="106.5" fontSize="5.5" fontWeight="600" fill="currentColor" opacity="0.5">SC</text>
            </g>

            {/* Card 5 · Camiseta (pink) */}
            <g>
              <rect x="87" y="64" width="66" height="46" rx="5" fill="currentColor" opacity="0.06" />
              <rect x="87" y="64" width="66" height="46" rx="5" fill="none" stroke="currentColor" strokeWidth="0.7" opacity="0.22" />
              <rect x="90" y="67" width="60" height="24" rx="3" fill="url(#catgPink)" />
              {/* T-shirt */}
              <path d="M114 74 Q 120 72 126 74 L 131 77 L 134 80 Q 135 82 133 83 L 129 82 L 129 89 L 111 89 L 111 82 L 107 83 Q 105 82 106 80 L 109 77 Z"
                    fill="#ffffff" opacity="0.96" />
              <ellipse cx="120" cy="74" rx="4" ry="1" fill="#be185d" />
              {/* variations dots */}
              <circle cx="139" cy="78" r="1.2" fill="#3b82f6" />
              <circle cx="142" cy="78" r="1.2" fill="#dc2626" />
              <circle cx="145" cy="78" r="1.2" fill="#0f172a" />
              {/* Price */}
              <rect x="92" y="95" width="30" height="2.5" rx="1.2" fill="currentColor" opacity="0.55" />
              <circle cx="95" cy="104" r="2.6" fill="#f9a825" />
              <text x="100.5" y="106.5" fontSize="7" fontWeight="800" fill="currentColor" opacity="0.95">250</text>
              <text x="118" y="106.5" fontSize="5.5" fontWeight="600" fill="currentColor" opacity="0.5">SC</text>
            </g>

            {/* Card 6 · Ingresso / Evento (gold) */}
            <g>
              <rect x="159" y="64" width="66" height="46" rx="5" fill="currentColor" opacity="0.06" />
              <rect x="159" y="64" width="66" height="46" rx="5" fill="none" stroke="currentColor" strokeWidth="0.7" opacity="0.22" />
              <rect x="162" y="67" width="60" height="24" rx="3" fill="url(#catgGold)" />
              {/* Ticket */}
              <path d="M180 74 L 206 74 Q 208 74 208 76 L 208 78 Q 206 78 206 80 Q 206 82 208 82 L 208 84 Q 208 86 206 86 L 180 86 Q 178 86 178 84 L 178 82 Q 180 82 180 80 Q 180 78 178 78 L 178 76 Q 178 74 180 74 Z"
                    fill="#ffffff" opacity="0.96" />
              <line x1="193" y1="76" x2="193" y2="84" stroke="#b45309" strokeWidth="0.8" strokeDasharray="1 1" />
              <rect x="183" y="78" width="7" height="1.2" rx="0.5" fill="#b45309" opacity="0.55" />
              <rect x="183" y="81" width="5" height="1" rx="0.5" fill="#b45309" opacity="0.4" />
              {/* Price */}
              <rect x="164" y="95" width="30" height="2.5" rx="1.2" fill="currentColor" opacity="0.55" />
              <circle cx="167" cy="104" r="2.6" fill="#f9a825" />
              <text x="172.5" y="106.5" fontSize="7" fontWeight="800" fill="currentColor" opacity="0.95">400</text>
              <text x="190" y="106.5" fontSize="5.5" fontWeight="600" fill="currentColor" opacity="0.5">SC</text>
            </g>
          </g>

          {/* Floating "+X prêmios" micro-badge */}
          <g className={styles.marketCatalogPlus}>
            <rect x="202" y="100" width="30" height="14" rx="7" fill="#17b26a" />
            <text x="217" y="110" textAnchor="middle" fontSize="6.5" fontWeight="800" fill="#ffffff" letterSpacing="0.4">+120</text>
          </g>
        </svg>
      );

    case 'coin':
      /* SmartCoin integration · central glowing coin with 2 orbiting labels
         "SmartCoin" and "EsquiCoin" alternating to reinforce personalization.
         Jornada mission icon on left arrow-ing into coin, reward gift on right. */
      return (
        <svg className={styles.featureArt} viewBox="0 0 240 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          {/* Halo ring */}
          <circle cx="120" cy="60" r="40" fill="none" stroke="#f9a825" strokeWidth="1" opacity="0.4" className={styles.marketCoinHalo} />
          {/* Flow lines · left and right */}
          <path d="M30 60 L 82 60" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.55" strokeDasharray="3 3" />
          <path d="M158 60 L 210 60" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.55" strokeDasharray="3 3" />
          {/* Arrow heads */}
          <path d="M78 56 L82 60 L78 64" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.8" />
          <path d="M206 56 L210 60 L206 64" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.8" />
          {/* Mission icon · left */}
          <text x="20" y="60" textAnchor="middle" dominantBaseline="central" fontSize="22">🎯</text>
          {/* Coin · center */}
          <text x="120" y="60" textAnchor="middle" dominantBaseline="central" fontSize="56" className={styles.marketCoinCenter} style={{ transformOrigin: '120px 60px' }}>🪙</text>
          {/* Reward · right */}
          <text x="220" y="60" textAnchor="middle" dominantBaseline="central" fontSize="22">🎁</text>
          {/* Name pill above coin · alternates SmartCoin / EsquiCoin */}
          <g className={styles.marketCoinNamePrimary}>
            <rect x="86" y="12" width="68" height="14" rx="7" fill="#f9a825" opacity="0.95" />
            <text x="120" y="21" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#0b0516" letterSpacing="0.5">SmartCoin</text>
          </g>
          <g className={styles.marketCoinNameSecondary}>
            <rect x="86" y="12" width="68" height="14" rx="7" fill="#f9a825" opacity="0.95" />
            <text x="120" y="21" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#0b0516" letterSpacing="0.5">EsquiCoin</text>
          </g>
          {/* +50 label below */}
          <text x="120" y="104" textAnchor="middle" fontSize="12" fontWeight="800" fill="currentColor" opacity="0.95">+50</text>
        </svg>
      );

    case 'approval':
      /* Tri-state pedidos · order card + leader avatar deciding + 3 status pills
         (Aberto · Aceito · Negado) highlighting in sequence to show the workflow. */
      return (
        <svg className={styles.featureArt} viewBox="0 0 240 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <defs>
            <clipPath id="mkApLeader"><circle cx="120" cy="36" r="12" /></clipPath>
          </defs>
          {/* Order card · left */}
          <g className={styles.marketApprovalOrder}>
            <rect x="10" y="20" width="64" height="40" rx="5" fill="currentColor" opacity="0.14" />
            <rect x="18" y="28" width="34" height="4" rx="2" fill="currentColor" opacity="0.85" />
            <rect x="18" y="38" width="48" height="3" rx="1.5" fill="currentColor" opacity="0.5" />
            <rect x="18" y="46" width="26" height="3" rx="1.5" fill="currentColor" opacity="0.4" />
            <circle cx="24" cy="55" r="3" fill="#f9a825" />
            <text x="32" y="58" fontSize="7.5" fontWeight="700" fill="currentColor" opacity="0.95">250</text>
          </g>
          {/* Arrow · order → leader */}
          <path d="M78 40 L 96 40" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" strokeDasharray="3 2" />
          <path d="M92 36 L96 40 L92 44" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.8" />
          {/* Leader avatar deciding */}
          <g className={styles.marketApprovalLeader}>
            <circle cx="120" cy="36" r="14" fill="#0b0516" />
            <circle cx="120" cy="36" r="13" fill="rgba(23, 178, 106, 0.2)" />
            <image href="/assets/images/smartapps/jornada/avatars/avatar-03.png" x="108" y="24" width="24" height="24" clipPath="url(#mkApLeader)" />
          </g>
          {/* Three decision arrows fanning out · up (Aberto persistente), right-down (Aceito), left-down (Negado) */}
          <path d="M140 40 L 168 40" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" strokeDasharray="3 2" />
          <path d="M164 36 L168 40 L164 44" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.8" />

          {/* Three status pills · stacked on the right · each highlights in turn */}
          {/* Pill 1 · Aberto (yellow) */}
          <g className={`${styles.marketApprovalPill} ${styles.marketApprovalPillAberto}`}>
            <rect x="172" y="14" width="62" height="18" rx="9" fill="#f9a825" />
            <circle cx="182" cy="23" r="3" fill="white" />
            <text x="216" y="26" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#0b0516" letterSpacing="0.6">ABERTO</text>
          </g>
          {/* Pill 2 · Aceito (green) */}
          <g className={`${styles.marketApprovalPill} ${styles.marketApprovalPillAceito}`}>
            <rect x="172" y="48" width="62" height="18" rx="9" fill="#17b26a" />
            <path d="M179 57 L182 60 L187 54" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <text x="216" y="60" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="white" letterSpacing="0.6">ACEITO</text>
          </g>
          {/* Pill 3 · Negado (red) */}
          <g className={`${styles.marketApprovalPill} ${styles.marketApprovalPillNegado}`}>
            <rect x="172" y="82" width="62" height="18" rx="9" fill="#dc2626" />
            <path d="M179 88 L187 96 M187 88 L179 96" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" />
            <text x="216" y="94" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="white" letterSpacing="0.6">NEGADO</text>
          </g>
          {/* Status label below order · "Pedido" */}
          <text x="42" y="76" textAnchor="middle" fontSize="8" fontWeight="700" fill="currentColor" opacity="0.7" letterSpacing="0.8">PEDIDO</text>
        </svg>
      );

    case 'credits':
      /* Dual credit flow · left column "automático" (Jornada → coin rain) ·
         right column "manual" (leader taps button → coin to avatar). */
      return (
        <svg className={styles.featureArt} viewBox="0 0 240 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <defs>
            <clipPath id="mkCrAvatar"><circle cx="56" cy="88" r="11" /></clipPath>
            <clipPath id="mkCrAvatar2"><circle cx="184" cy="88" r="11" /></clipPath>
          </defs>
          {/* Divider · center */}
          <line x1="120" y1="12" x2="120" y2="108" stroke="currentColor" strokeWidth="0.8" opacity="0.2" strokeDasharray="2 3" />

          {/* Left · AUTOMÁTICO · Jornada mission icon + 3 coin rain */}
          <text x="56" y="24" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="currentColor" opacity="0.75" letterSpacing="0.9">AUTOMÁTICO</text>
          <text x="56" y="40" textAnchor="middle" dominantBaseline="central" fontSize="18">🎯</text>
          <text x="40" y="62" textAnchor="middle" dominantBaseline="central" fontSize="13" className={styles.marketCreditsCoinA1}>🪙</text>
          <text x="56" y="66" textAnchor="middle" dominantBaseline="central" fontSize="13" className={styles.marketCreditsCoinA2}>🪙</text>
          <text x="72" y="62" textAnchor="middle" dominantBaseline="central" fontSize="13" className={styles.marketCreditsCoinA3}>🪙</text>
          {/* Avatar at bottom · receiver */}
          <circle cx="56" cy="88" r="12" fill="#0b0516" />
          <image href="/assets/images/smartapps/jornada/avatars/avatar-20.png" x="45" y="77" width="22" height="22" clipPath="url(#mkCrAvatar)" />

          {/* Right · MANUAL · leader button tap + single coin */}
          <text x="184" y="24" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="currentColor" opacity="0.75" letterSpacing="0.9">MANUAL</text>
          {/* Leader button */}
          <g className={styles.marketCreditsButton}>
            <rect x="160" y="32" width="48" height="18" rx="9" fill="#17b26a" opacity="0.9" />
            <text x="184" y="44" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="white">+50 SC</text>
          </g>
          {/* Single falling coin */}
          <text x="184" y="66" textAnchor="middle" dominantBaseline="central" fontSize="14" className={styles.marketCreditsCoinM}>🪙</text>
          {/* Avatar receiver */}
          <circle cx="184" cy="88" r="12" fill="#0b0516" />
          <image href="/assets/images/smartapps/jornada/avatars/avatar-03.png" x="173" y="77" width="22" height="22" clipPath="url(#mkCrAvatar2)" />
        </svg>
      );

    case 'redemption':
      /* Transaction history · 3 timeline rows with coin deltas (+ and - alternating)
         and product thumbs · visualizes full traceability. */
      return (
        <svg className={styles.featureArt} viewBox="0 0 240 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          {/* Vertical timeline axis */}
          <line x1="28" y1="14" x2="28" y2="106" stroke="currentColor" strokeWidth="1" opacity="0.25" strokeDasharray="2 2" />

          {/* Row 1 · +250 credit from mission */}
          <g className={styles.marketRedemptionRow1}>
            <circle cx="28" cy="26" r="5" fill="#17b26a" />
            <rect x="44" y="18" width="178" height="16" rx="3" fill="currentColor" opacity="0.1" />
            <text x="52" y="29" fontSize="8.5" fontWeight="700" fill="currentColor" opacity="0.95">+250 SC · Missão concluída</text>
            <circle cx="212" cy="26" r="4" fill="#f9a825" />
          </g>

          {/* Row 2 · -180 redemption · product troca */}
          <g className={styles.marketRedemptionRow2}>
            <circle cx="28" cy="60" r="5" fill="#f79009" />
            <rect x="44" y="52" width="178" height="16" rx="3" fill="currentColor" opacity="0.1" />
            <text x="52" y="63" fontSize="8.5" fontWeight="700" fill="#f79009" opacity="0.95">−180 SC · Voucher resgatado</text>
            <rect x="206" y="56" width="12" height="8" rx="1.5" fill="currentColor" opacity="0.6" />
          </g>

          {/* Row 3 · +50 credit manual */}
          <g className={styles.marketRedemptionRow3}>
            <circle cx="28" cy="94" r="5" fill="#17b26a" />
            <rect x="44" y="86" width="178" height="16" rx="3" fill="currentColor" opacity="0.1" />
            <text x="52" y="97" fontSize="8.5" fontWeight="700" fill="currentColor" opacity="0.85">+50 SC · Crédito manual</text>
            <circle cx="212" cy="94" r="4" fill="#f9a825" />
          </g>
        </svg>
      );

    case 'prompt':
      /* SIA chat · user prompt bubble (left/top) + AI response bubble (right/bottom)
         with SIA badge and typing dots that pulse to show "AI is generating". */
      return (
        <svg className={styles.featureArt} viewBox="0 0 240 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          {/* User prompt bubble · top-left */}
          <g className={styles.siaPromptUser}>
            <rect x="14" y="14" width="108" height="30" rx="14" fill="currentColor" opacity="0.22" />
            {/* Avatar indicator · left of bubble */}
            <circle cx="8" cy="38" r="4" fill="currentColor" opacity="0.55" />
            {/* Text lines inside user bubble */}
            <rect x="26" y="23" width="70" height="3" rx="1.5" fill="currentColor" opacity="0.75" />
            <rect x="26" y="31" width="50" height="2.5" rx="1.2" fill="currentColor" opacity="0.5" />
            {/* Bubble tail pointing left */}
            <path d="M14 38 L8 44 L18 42 Z" fill="currentColor" opacity="0.22" />
          </g>

          {/* AI response bubble · bottom-right */}
          <g className={styles.siaPromptAi}>
            <rect x="70" y="60" width="160" height="50" rx="18" fill="currentColor" opacity="0.96" />
            {/* SIA badge · top-left of bubble · cyan accent */}
            <rect x="80" y="66" width="28" height="12" rx="6" fill="#67e8f9" />
            <text x="94" y="74.5" textAnchor="middle" fontSize="7" fontWeight="800" fill="#0f172a" letterSpacing="0.6">SIA</text>
            {/* Response text lines (revealed after typing) */}
            <rect x="80" y="84" width="120" height="3" rx="1.5" fill="white" opacity="0.9" className={styles.siaPromptLine1} />
            <rect x="80" y="92" width="140" height="3" rx="1.5" fill="white" opacity="0.75" className={styles.siaPromptLine2} />
            <rect x="80" y="100" width="86" height="3" rx="1.5" fill="white" opacity="0.7" className={styles.siaPromptLine3} />
            {/* Typing dots · visible during "generating" phase, fade out before lines appear */}
            <circle cx="86" cy="92" r="3" fill="#67e8f9" className={styles.siaPromptDot1} />
            <circle cx="96" cy="92" r="3" fill="#67e8f9" className={styles.siaPromptDot2} />
            <circle cx="106" cy="92" r="3" fill="#67e8f9" className={styles.siaPromptDot3} />
            {/* Bubble tail pointing right */}
            <path d="M230 84 L236 90 L226 88 Z" fill="currentColor" opacity="0.96" />
          </g>
        </svg>
      );

    case 'brain':
      /* SIA neural network · hexagonal mesh of nodes connected by lines,
         central SIA hub, nodes pulse in sequence suggesting "thinking". */
      return (
        <svg className={styles.featureArt} viewBox="0 0 240 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          {/* Ambient aura around the hub */}
          <ellipse cx="120" cy="60" rx="70" ry="46" fill="#6366f1" opacity="0.18" className={styles.siaBrainAura} />

          {/* Neural connections · thin lines linking outer nodes to hub */}
          <g className={styles.siaBrainConnections} stroke="#67e8f9" strokeWidth="1" fill="none" opacity="0.55">
            <line x1="54" y1="34" x2="108" y2="52" />
            <line x1="40" y1="62" x2="108" y2="60" />
            <line x1="58" y1="90" x2="108" y2="68" />
            <line x1="186" y1="32" x2="132" y2="52" />
            <line x1="200" y1="60" x2="132" y2="60" />
            <line x1="182" y1="92" x2="132" y2="68" />
            <line x1="120" y1="18" x2="120" y2="48" />
            <line x1="120" y1="72" x2="120" y2="102" />
          </g>

          {/* Outer nodes · pulse in sequence */}
          <circle cx="54" cy="34" r="4.5" fill="#67e8f9" className={styles.siaBrainNode1} />
          <circle cx="40" cy="62" r="5.5" fill="#818cf8" className={styles.siaBrainNode2} />
          <circle cx="58" cy="90" r="4" fill="#a78bfa" className={styles.siaBrainNode3} />
          <circle cx="186" cy="32" r="4" fill="#a78bfa" className={styles.siaBrainNode4} />
          <circle cx="200" cy="60" r="5.5" fill="#67e8f9" className={styles.siaBrainNode5} />
          <circle cx="182" cy="92" r="4.5" fill="#818cf8" className={styles.siaBrainNode6} />
          <circle cx="120" cy="18" r="4" fill="#67e8f9" className={styles.siaBrainNode7} />
          <circle cx="120" cy="102" r="4" fill="#a78bfa" className={styles.siaBrainNode8} />

          {/* Central hub · SIA */}
          <circle cx="120" cy="60" r="16" fill="rgba(103, 232, 249, 0.28)" className={styles.siaBrainHub} />
          <circle cx="120" cy="60" r="12" fill="none" stroke="#67e8f9" strokeWidth="1.5" />
          <text x="120" y="63.5" textAnchor="middle" fontSize="8" fontWeight="800" fill="#ffffff" letterSpacing="0.7">SIA</text>
        </svg>
      );

    case 'rsJobAi':
      /* R&S · vaga sendo escrita pela IA · linhas "digitam" e o sparkle pulsa */
      return (
        <svg className={styles.featureArt} viewBox="0 0 240 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <rect x="72" y="24" width="96" height="80" rx="9" fill="currentColor" opacity="0.14" />
          <rect x="72" y="24" width="96" height="80" rx="9" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.35" />
          <rect x="84" y="38" width="44" height="7" rx="3.5" fill="currentColor" opacity="0.92" />
          <rect className={styles.artJobLine1} x="84" y="56" width="72" height="6" rx="3" fill="currentColor" opacity="0.6" />
          <rect className={styles.artJobLine2} x="84" y="70" width="60" height="6" rx="3" fill="currentColor" opacity="0.6" />
          <rect className={styles.artJobLine3} x="84" y="84" width="68" height="6" rx="3" fill="currentColor" opacity="0.6" />
          <g className={styles.artJobSparkle}>
            <path d="M170 28 l3.2 7 7 3.2 -7 3.2 -3.2 7 -3.2 -7 -7 -3.2 7 -3.2 z" fill="#ffffff" opacity="0.95" />
            <circle cx="184" cy="22" r="1.8" fill="#ffffff" opacity="0.85" />
          </g>
        </svg>
      );

    case 'rsStages':
      /* R&S · etapas do processo · chips encaixam de cima pra baixo */
      return (
        <svg className={styles.featureArt} viewBox="0 0 240 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <line x1="60" y1="30" x2="60" y2="94" stroke="currentColor" strokeWidth="2" opacity="0.3" />
          <g className={styles.artStage1}>
            <circle cx="60" cy="32" r="6" fill="#ffffff" opacity="0.95" />
            <rect x="76" y="24" width="104" height="16" rx="8" fill="currentColor" opacity="0.24" />
          </g>
          <g className={styles.artStage2}>
            <circle cx="60" cy="53" r="6" fill="#ffffff" opacity="0.95" />
            <rect x="76" y="45" width="88" height="16" rx="8" fill="currentColor" opacity="0.24" />
          </g>
          <g className={styles.artStage3}>
            <circle cx="60" cy="74" r="6" fill="#ffffff" opacity="0.95" />
            <rect x="76" y="66" width="96" height="16" rx="8" fill="currentColor" opacity="0.24" />
          </g>
          <g className={styles.artStage4}>
            <circle cx="60" cy="95" r="6" fill="#ffffff" opacity="0.95" />
            <rect x="76" y="87" width="80" height="16" rx="8" fill="currentColor" opacity="0.24" />
          </g>
        </svg>
      );

    case 'rsExam':
      /* R&S · prova/avaliação · caixas de resposta recebem check em sequência */
      return (
        <svg className={styles.featureArt} viewBox="0 0 240 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <rect x="64" y="22" width="112" height="80" rx="9" fill="currentColor" opacity="0.12" />
          <rect x="64" y="22" width="112" height="80" rx="9" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.32" />
          {/* row 1 */}
          <rect x="78" y="34" width="16" height="16" rx="4" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.7" />
          <rect x="102" y="39" width="58" height="6" rx="3" fill="currentColor" opacity="0.5" />
          <path className={styles.artExamCheck1} d="M81 42 l3.4 3.4 6.4 -7.4" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          {/* row 2 */}
          <rect x="78" y="56" width="16" height="16" rx="4" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.7" />
          <rect x="102" y="61" width="66" height="6" rx="3" fill="currentColor" opacity="0.5" />
          <path className={styles.artExamCheck2} d="M81 64 l3.4 3.4 6.4 -7.4" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          {/* row 3 */}
          <rect x="78" y="78" width="16" height="16" rx="4" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.7" />
          <rect x="102" y="83" width="50" height="6" rx="3" fill="currentColor" opacity="0.5" />
          <path className={styles.artExamCheck3} d="M81 86 l3.4 3.4 6.4 -7.4" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'rsReview':
      /* R&S · parecer/avaliação · estrelas preenchem da esquerda pra direita */
      return (
        <svg className={styles.featureArt} viewBox="0 0 240 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <rect x="60" y="30" width="120" height="60" rx="10" fill="currentColor" opacity="0.12" />
          <rect x="76" y="70" width="88" height="6" rx="3" fill="currentColor" opacity="0.4" />
          <g fill="#ffffff">
            <g transform="translate(84,54)"><path className={styles.artStar1} d="M0 -9 L2.6 -2.8 9.5 -2.8 3.8 1.5 5.9 8.5 0 4.5 -5.9 8.5 -3.8 1.5 -9.5 -2.8 -2.6 -2.8 Z" /></g>
            <g transform="translate(102,54)"><path className={styles.artStar2} d="M0 -9 L2.6 -2.8 9.5 -2.8 3.8 1.5 5.9 8.5 0 4.5 -5.9 8.5 -3.8 1.5 -9.5 -2.8 -2.6 -2.8 Z" /></g>
            <g transform="translate(120,54)"><path className={styles.artStar3} d="M0 -9 L2.6 -2.8 9.5 -2.8 3.8 1.5 5.9 8.5 0 4.5 -5.9 8.5 -3.8 1.5 -9.5 -2.8 -2.6 -2.8 Z" /></g>
            <g transform="translate(138,54)"><path className={styles.artStar4} d="M0 -9 L2.6 -2.8 9.5 -2.8 3.8 1.5 5.9 8.5 0 4.5 -5.9 8.5 -3.8 1.5 -9.5 -2.8 -2.6 -2.8 Z" /></g>
            <g transform="translate(156,54)"><path className={styles.artStar5} d="M0 -9 L2.6 -2.8 9.5 -2.8 3.8 1.5 5.9 8.5 0 4.5 -5.9 8.5 -3.8 1.5 -9.5 -2.8 -2.6 -2.8 Z" /></g>
          </g>
        </svg>
      );

    case 'rsApply':
      /* R&S · candidatura · cursor clica em "Candidatar-se" e o check confirma */
      return (
        <svg className={styles.featureArt} viewBox="0 0 240 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <rect x="66" y="20" width="108" height="82" rx="10" fill="currentColor" opacity="0.12" />
          <circle cx="88" cy="42" r="11" fill="#ffffff" opacity="0.9" />
          <rect x="106" y="35" width="52" height="6" rx="3" fill="currentColor" opacity="0.55" />
          <rect x="106" y="47" width="38" height="6" rx="3" fill="currentColor" opacity="0.4" />
          <g className={styles.artApplyBtn}>
            <rect x="80" y="70" width="80" height="22" rx="11" fill="#ffffff" opacity="0.95" />
            <rect x="98" y="79" width="44" height="5" rx="2.5" fill="currentColor" opacity="0.5" />
          </g>
          <path className={styles.artApplyCursor} d="M0 0 L0 15 L4 11 L7 17 L9 16 L6 10 L11 10 Z" fill="#ffffff" stroke="currentColor" strokeWidth="0.8" />
          <g className={styles.artApplyCheck}>
            <circle cx="160" cy="42" r="12" fill="#ffffff" />
            <path d="M154 42 l4 4 8 -9" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </svg>
      );

    case 'rsFunnel':
      /* R&S · funil do processo · faixas abrem em sequência e a gota desce */
      return (
        <svg className={styles.featureArt} viewBox="0 0 240 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <rect className={styles.artFunnelBar1} x="60" y="26" width="120" height="14" rx="4" fill="currentColor" opacity="0.85" />
          <rect className={styles.artFunnelBar2} x="74" y="46" width="92" height="14" rx="4" fill="currentColor" opacity="0.68" />
          <rect className={styles.artFunnelBar3} x="88" y="66" width="64" height="14" rx="4" fill="currentColor" opacity="0.52" />
          <rect className={styles.artFunnelBar4} x="100" y="86" width="40" height="14" rx="4" fill="currentColor" opacity="0.42" />
          <circle className={styles.artFunnelDrop} cx="120" cy="20" r="4.5" fill="#ffffff" opacity="0.95" />
        </svg>
      );

    case 'sbDocs':
      /* SmartBoarding · coleta de documentos · celular envia RG e comprovante, checks confirmam */
      return (
        <svg className={styles.featureArt} viewBox="0 0 240 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <rect x="48" y="14" width="52" height="92" rx="10" fill="currentColor" opacity="0.16" />
          <rect x="48" y="14" width="52" height="92" rx="10" fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.5" />
          <rect x="68" y="20" width="12" height="3" rx="1.5" fill="currentColor" opacity="0.5" />
          <g className={styles.artSbDocsArrow}>
            <path d="M74 62 V40 M65 49 L74 40 L83 49" fill="none" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <path d="M62 74 H86" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" opacity="0.85" />
          <rect x="62" y="86" width="24" height="5" rx="2.5" fill="currentColor" opacity="0.4" />
          <path d="M100 56 C108 56 106 43 114 43" fill="none" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.5" />
          <path d="M100 64 C108 64 106 85 114 85" fill="none" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.5" />
          <g className={styles.artSbDocsId}>
            <rect x="114" y="26" width="84" height="34" rx="6" fill="currentColor" opacity="0.2" />
            <rect x="114" y="26" width="84" height="34" rx="6" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.45" />
            <rect x="123" y="34" width="16" height="18" rx="3" fill="#ffffff" opacity="0.9" />
            <rect x="146" y="35" width="40" height="5" rx="2.5" fill="currentColor" opacity="0.85" />
            <rect x="146" y="45" width="28" height="5" rx="2.5" fill="currentColor" opacity="0.5" />
          </g>
          <g className={styles.artSbDocsProof}>
            <rect x="114" y="68" width="84" height="34" rx="6" fill="currentColor" opacity="0.2" />
            <rect x="114" y="68" width="84" height="34" rx="6" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.45" />
            <rect x="123" y="76" width="30" height="5" rx="2.5" fill="currentColor" opacity="0.85" />
            <rect x="123" y="86" width="62" height="4" rx="2" fill="currentColor" opacity="0.5" />
            <rect x="123" y="94" width="44" height="4" rx="2" fill="currentColor" opacity="0.4" />
          </g>
          <g className={styles.artSbDocsCheck1}>
            <circle cx="200" cy="26" r="9" fill="#ffffff" />
            <path d="M195.5 26 l3 3 5.5 -6.5" fill="none" stroke="#17b26a" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <g className={styles.artSbDocsCheck2}>
            <circle cx="200" cy="68" r="9" fill="#ffffff" />
            <path d="M195.5 68 l3 3 5.5 -6.5" fill="none" stroke="#17b26a" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </svg>
      );

    case 'sbSign':
      /* SmartBoarding · assinatura eletrônica · traço assina o contrato, OTP preenche, escudo valida */
      return (
        <svg className={styles.featureArt} viewBox="0 0 240 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <rect x="50" y="16" width="92" height="88" rx="9" fill="currentColor" opacity="0.14" />
          <rect x="50" y="16" width="92" height="88" rx="9" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.38" />
          <rect x="62" y="28" width="40" height="7" rx="3.5" fill="currentColor" opacity="0.92" />
          <rect x="62" y="42" width="68" height="5" rx="2.5" fill="currentColor" opacity="0.5" />
          <rect x="62" y="52" width="58" height="5" rx="2.5" fill="currentColor" opacity="0.5" />
          <rect x="62" y="62" width="64" height="5" rx="2.5" fill="currentColor" opacity="0.5" />
          <path
            className={styles.artSbSignStroke}
            d="M64 84 c5 -12 9 -12 11 -3 s5 7 9 -5 s6 9 11 1 s7 -5 12 -2"
            pathLength="1"
            fill="none"
            stroke="#ffffff"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="62" y="91" width="68" height="1.6" rx="0.8" fill="currentColor" opacity="0.5" />
          <g fill="currentColor">
            <rect x="152" y="28" width="14" height="20" rx="4" opacity="0.2" />
            <rect x="170" y="28" width="14" height="20" rx="4" opacity="0.2" />
            <rect x="188" y="28" width="14" height="20" rx="4" opacity="0.2" />
            <rect x="206" y="28" width="14" height="20" rx="4" opacity="0.2" />
          </g>
          <g fill="none" stroke="currentColor" strokeWidth="1" opacity="0.5">
            <rect x="152" y="28" width="14" height="20" rx="4" />
            <rect x="170" y="28" width="14" height="20" rx="4" />
            <rect x="188" y="28" width="14" height="20" rx="4" />
            <rect x="206" y="28" width="14" height="20" rx="4" />
          </g>
          <g fill="#ffffff">
            <circle className={styles.artSbSignOtp1} cx="159" cy="38" r="2.8" />
            <circle className={styles.artSbSignOtp2} cx="177" cy="38" r="2.8" />
            <circle className={styles.artSbSignOtp3} cx="195" cy="38" r="2.8" />
            <circle className={styles.artSbSignOtp4} cx="213" cy="38" r="2.8" />
          </g>
          <g className={styles.artSbSignShield}>
            <path d="M186 64 l16 6 v12 c0 10 -7 17 -16 21 c-9 -4 -16 -11 -16 -21 v-12 z" fill="#ffffff" opacity="0.95" />
            <path d="M178 84 l6 6 11 -12" fill="none" stroke="#17b26a" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </svg>
      );

    case 'sbEsocial':
      /* SmartBoarding · qualificação cadastral · linhas CPF/NIS/data validam e o selo confirma */
      return (
        <svg className={styles.featureArt} viewBox="0 0 240 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <rect x="44" y="16" width="124" height="88" rx="9" fill="currentColor" opacity="0.14" />
          <rect x="44" y="16" width="124" height="88" rx="9" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.36" />
          <circle cx="62" cy="33" r="8" fill="#ffffff" opacity="0.9" />
          <rect x="76" y="28" width="50" height="6" rx="3" fill="currentColor" opacity="0.9" />
          <rect x="76" y="38" width="34" height="5" rx="2.5" fill="currentColor" opacity="0.5" />
          <rect x="56" y="55" width="22" height="6" rx="3" fill="currentColor" opacity="0.85" />
          <rect x="86" y="55" width="46" height="6" rx="3" fill="currentColor" opacity="0.5" />
          <circle cx="152" cy="58" r="7" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.6" />
          <g className={styles.artSbEsocialOk1}>
            <circle cx="152" cy="58" r="7" fill="#17b26a" />
            <path d="M148.4 58 l2.6 2.6 4.6 -5.2" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <rect x="56" y="73" width="22" height="6" rx="3" fill="currentColor" opacity="0.85" />
          <rect x="86" y="73" width="40" height="6" rx="3" fill="currentColor" opacity="0.5" />
          <circle cx="152" cy="76" r="7" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.6" />
          <g className={styles.artSbEsocialOk2}>
            <circle cx="152" cy="76" r="7" fill="#17b26a" />
            <path d="M148.4 76 l2.6 2.6 4.6 -5.2" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <rect x="56" y="91" width="22" height="6" rx="3" fill="currentColor" opacity="0.85" />
          <rect x="86" y="91" width="50" height="6" rx="3" fill="currentColor" opacity="0.5" />
          <circle cx="152" cy="94" r="7" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.6" />
          <g className={styles.artSbEsocialOk3}>
            <circle cx="152" cy="94" r="7" fill="#17b26a" />
            <path d="M148.4 94 l2.6 2.6 4.6 -5.2" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <g className={styles.artSbEsocialBadge}>
            <circle className={styles.artSbEsocialRing} cx="198" cy="56" r="22" fill="none" stroke="#ffffff" strokeWidth="1.5" />
            <rect x="174" y="36" width="48" height="40" rx="12" fill="#ffffff" opacity="0.96" />
            <circle cx="198" cy="51" r="8" fill="#17b26a" />
            <path d="M193.8 51 l3.2 3.2 5.4 -6.2" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <text x="198" y="70.5" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#075985" letterSpacing="0.2">eSocial</text>
          </g>
        </svg>
      );

    case 'sbChecklist':
      /* SmartBoarding · checklist de onboarding · tarefas de RH, Gestor e Colaborador marcam em sequência */
      return (
        <svg className={styles.featureArt} viewBox="0 0 240 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <rect x="48" y="16" width="144" height="88" rx="9" fill="currentColor" opacity="0.14" />
          <rect x="48" y="16" width="144" height="88" rx="9" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.36" />
          <rect x="60" y="29" width="14" height="14" rx="4" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.75" />
          <g className={styles.artSbTask1}>
            <rect x="60" y="29" width="14" height="14" rx="4" fill="#ffffff" />
            <path d="M63 36 l3.2 3.2 5.2 -6" fill="none" stroke="#17b26a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <rect x="82" y="33" width="50" height="6" rx="3" fill="currentColor" opacity="0.6" />
          <rect x="142" y="30" width="40" height="12" rx="6" fill="currentColor" opacity="0.26" />
          <text x="162" y="38.6" textAnchor="middle" fontSize="7" fontWeight="700" fill="#ffffff">RH</text>
          <rect x="60" y="53" width="14" height="14" rx="4" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.75" />
          <g className={styles.artSbTask2}>
            <rect x="60" y="53" width="14" height="14" rx="4" fill="#ffffff" />
            <path d="M63 60 l3.2 3.2 5.2 -6" fill="none" stroke="#17b26a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <rect x="82" y="57" width="42" height="6" rx="3" fill="currentColor" opacity="0.6" />
          <rect x="142" y="54" width="40" height="12" rx="6" fill="currentColor" opacity="0.26" />
          <text x="162" y="62.6" textAnchor="middle" fontSize="7" fontWeight="700" fill="#ffffff">Gestor</text>
          <rect x="60" y="77" width="14" height="14" rx="4" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.75" />
          <g className={styles.artSbTask3}>
            <rect x="60" y="77" width="14" height="14" rx="4" fill="#ffffff" />
            <path d="M63 84 l3.2 3.2 5.2 -6" fill="none" stroke="#17b26a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <rect x="82" y="81" width="46" height="6" rx="3" fill="currentColor" opacity="0.6" />
          <rect x="142" y="78" width="40" height="12" rx="6" fill="currentColor" opacity="0.26" />
          <text x="162" y="86.6" textAnchor="middle" fontSize="7" fontWeight="700" fill="#ffffff">Colab.</text>
        </svg>
      );

    case 'sbTrail':
      /* SmartBoarding · trilha de onboarding · caminho avança do dia 1 até os 30 dias */
      return (
        <svg className={styles.featureArt} viewBox="0 0 240 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <path d="M34 86 C64 86 70 62 102 62 S146 36 206 36" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 7" opacity="0.5" />
          <path
            className={styles.artSbTrailProgress}
            d="M34 86 C64 86 70 62 102 62 S146 36 206 36"
            pathLength="1"
            fill="none"
            stroke="#ffffff"
            strokeWidth="3.4"
            strokeLinecap="round"
          />
          <circle cx="34" cy="86" r="9" fill="#ffffff" />
          <path d="M29.6 86 l3.2 3.2 5.6 -6.4" fill="none" stroke="#17b26a" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <text x="34" y="106" textAnchor="middle" fontSize="8" fontWeight="700" fill="#ffffff">Dia 1</text>
          <circle className={styles.artSbTrailPulse} cx="102" cy="62" r="9" fill="none" stroke="#ffffff" strokeWidth="1.5" />
          <circle cx="102" cy="62" r="9" fill="#ffffff" />
          <circle cx="102" cy="62" r="4" fill="#17b26a" />
          <text x="102" y="86" textAnchor="middle" fontSize="8" fontWeight="700" fill="#ffffff">Sem. 1</text>
          <circle cx="206" cy="36" r="9" fill="none" stroke="#ffffff" strokeWidth="1.8" opacity="0.85" />
          <g className={styles.artSbTrailGoal}>
            <circle cx="206" cy="36" r="9" fill="#ffffff" />
            <path d="M201.6 36 l3.2 3.2 5.6 -6.4" fill="none" stroke="#17b26a" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <text x="206" y="58" textAnchor="middle" fontSize="8" fontWeight="700" fill="#ffffff">30 dias</text>
        </svg>
      );

    case 'sbFollowUp':
      /* SmartBoarding · acompanhamento · anel de progresso do novo colaborador + timeline de status */
      return (
        <svg className={styles.featureArt} viewBox="0 0 240 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <rect x="36" y="16" width="80" height="88" rx="9" fill="currentColor" opacity="0.14" />
          <rect x="36" y="16" width="80" height="88" rx="9" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.36" />
          <circle cx="76" cy="52" r="24" fill="none" stroke="currentColor" strokeWidth="6" opacity="0.26" />
          <g transform="rotate(-90 76 52)">
            <circle
              className={styles.artSbRing}
              cx="76"
              cy="52"
              r="24"
              pathLength="1"
              fill="none"
              stroke="#ffffff"
              strokeWidth="6"
              strokeLinecap="round"
            />
          </g>
          <text x="76" y="57" textAnchor="middle" fontSize="14" fontWeight="800" fill="#ffffff">72%</text>
          <rect x="54" y="87" width="44" height="5" rx="2.5" fill="currentColor" opacity="0.85" />
          <rect x="62" y="96" width="28" height="4" rx="2" fill="currentColor" opacity="0.45" />
          <rect x="126" y="16" width="86" height="88" rx="9" fill="currentColor" opacity="0.12" />
          <line x1="140" y1="34" x2="140" y2="94" stroke="currentColor" strokeWidth="1.6" opacity="0.4" />
          <g className={styles.artSbStatus1}>
            <circle cx="140" cy="34" r="6" fill="#ffffff" />
            <path d="M137 34 l2 2 3.6 -4.2" fill="none" stroke="#17b26a" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <rect x="152" y="31" width="48" height="6" rx="3" fill="currentColor" opacity="0.6" />
          <g className={styles.artSbStatus2}>
            <circle cx="140" cy="54" r="6" fill="#ffffff" />
            <path d="M137 54 l2 2 3.6 -4.2" fill="none" stroke="#17b26a" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <rect x="152" y="51" width="40" height="6" rx="3" fill="currentColor" opacity="0.6" />
          <g className={styles.artSbStatus3}>
            <circle cx="140" cy="74" r="6" fill="#ffffff" />
            <path d="M137 74 l2 2 3.6 -4.2" fill="none" stroke="#17b26a" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <rect x="152" y="71" width="44" height="6" rx="3" fill="currentColor" opacity="0.6" />
          <circle className={styles.artSbStatusPulse} cx="140" cy="94" r="6" fill="none" stroke="#ffffff" strokeWidth="1.5" />
          <circle cx="140" cy="94" r="6" fill="none" stroke="#ffffff" strokeWidth="1.8" />
          <rect x="152" y="91" width="34" height="6" rx="3" fill="currentColor" opacity="0.4" />
        </svg>
      );

    default:
      return null;
  }
}

function FeatureGrid({ features }: { features: SmartAppFeature[] }) {
  const richFeatures = features.filter((f) => f.title && f.description && f.visual);

  /* Use rich layout when at least one feature has full metadata */
  if (richFeatures.length > 0) {
    /* Featured-count varia conforme total de features visíveis:
       · ≤4 features (SIA) · só 1 hero + restantes compactos em 1 linha
       · 6 features (Jornada) · 2 featured + 4 compactos em 2 linhas */
    const featuredCount = features.length <= 4 ? 1 : 2;
    return (
      <div className={styles.richFeatureGrid}>
        {features.map((feature, idx) => {
          if (feature.title && feature.description && feature.visual) {
            const variantClass = FEATURE_VARIANT_CLASS[feature.visual];
            const featured = idx < featuredCount;
            return (
              <div
                key={feature.label}
                className={`${styles.richFeatureCard} ${featured ? styles.richFeatureCardFeatured : styles.richFeatureCardCompact}`}
              >
                <div className={`${styles.featureVisual} ${styles[variantClass]}`}>
                  <FeatureVisualArt visual={feature.visual} />
                </div>
                <div className={styles.featureBody}>
                  <h3 className={styles.featureTitle}>{feature.title}</h3>
                  <p className={styles.featureDescription}>{feature.description}</p>
                </div>
              </div>
            );
          }
          /* Fallback within rich grid — simple card with check icon */
          return (
            <div key={feature.label} className={styles.featureCard}>
              <div className={styles.featureCardIcon}>
                <Check size={14} strokeWidth={2.5} />
              </div>
              <p className={styles.featureCardLabel}>{feature.label}</p>
            </div>
          );
        })}
      </div>
    );
  }

  /* Simple grid (backward compat for other SmartApps) */
  return (
    <div className={styles.featureGrid}>
      {features.map((feature) => (
        <div key={feature.label} className={styles.featureCard}>
          <div className={styles.featureCardIcon}>
            <Check size={14} strokeWidth={2.5} />
          </div>
          <p className={styles.featureCardLabel}>{feature.label}</p>
        </div>
      ))}
    </div>
  );
}

interface PricingSectionProps {
  plans: PricingPlan[];
  activePlanId: string | null;
  onActivePlanChange: (id: string | null) => void;
  title?: string;
  subtitle?: string;
  /** Conteúdo extra abaixo dos cards (tabela, simulador) · recebe o gatilho
      do fluxo de contratação pra CTAs externos aos cards. */
  renderExtra?: (requestPlan: (planId: string) => void) => ReactNode;
  /** Texto do sucesso da contratação · default fala da área técnica (Connector). */
  successText?: string;
  /** Condições exibidas no modal + aceite obrigatório antes de confirmar contratação/troca.
      O texto aceito fica visível no próprio modal (nunca pedir aceite de documento ausente). */
  terms?: { title: string; items: string[]; acceptLead: string; linkLabel: string };
  /** Cards dividem a largura (sem largura fixa) · volta pro carrossel abaixo do mínimo. */
  fluid?: boolean;
  /** Controles entre o título e os cards (ex: toggle mensal/anual + ajuda). */
  toolbar?: ReactNode;
  /** Intercepta o CTA de um plano · retorna true quando o produto trata o fluxo
      (ex: SIA Pro abre a escolha da faixa de créditos antes de contratar). */
  onPlanCta?: (planId: string) => boolean;
}

/* "R$ 1.290,00" → moeda menor + número em destaque. */
function PlanPrice({ value }: { value: string }) {
  const match = value.match(/^R\$\s*(.+)$/);
  if (!match) return <>{value}</>;
  return (
    <>
      <span className={styles.pricingPlanCurrency}>R$</span>
      {match[1]}
    </>
  );
}

function PricingSection({
  plans,
  activePlanId,
  onActivePlanChange,
  title = 'Planos que crescem com a sua empresa',
  subtitle = 'Comece grátis e escale quando fizer sentido · Plano Básico para começar, PRO sob medida para o tamanho da sua operação.',
  renderExtra,
  successText = 'Seu acesso foi liberado. Vamos levar você para a área técnica para começar a integração.',
  terms,
  fluid = false,
  toolbar,
  onPlanCta,
}: PricingSectionProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  /* Quando todos os planos cabem no container, centraliza · senão alinha em
     start (evita clipar a primeira card no Connector com 6 planos) */
  const [fitsAll, setFitsAll] = useState(false);

  /* Plan contract flow — active plan is now controlled by parent */
  const [pendingPlan, setPendingPlan] = useState<PricingPlan | null>(null);
  const [contactSent, setContactSent] = useState(false);
  const [contractSuccess, setContractSuccess] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);

  const activePlan = activePlanId ? plans.find((p) => p.id === activePlanId) ?? null : null;
  const anyPriceFrom = plans.some((p) => p.priceFrom);

  function getRank(id: string) {
    return plans.findIndex((p) => p.id === id);
  }

  /* Plans with "Falar com consultor" CTA go through a contact-request flow
     instead of the standard upgrade/downgrade confirmation */
  function isContactRequest(plan: PricingPlan | null): boolean {
    return plan?.ctaLabel === 'Falar com consultor';
  }

  const changeType: 'upgrade' | 'downgrade' | 'new' | 'contact' | null = (() => {
    if (!pendingPlan) return null;
    if (isContactRequest(pendingPlan)) return 'contact';
    if (!activePlan) return 'new';
    return getRank(pendingPlan.id) > getRank(activePlan.id) ? 'upgrade' : 'downgrade';
  })();

  function handleContract(plan: PricingPlan) {
    if (onPlanCta?.(plan.id)) return;
    if (plan.id === activePlanId) return;
    setPendingPlan(plan);
    setContactSent(false);
    setTermsAccepted(false);
  }

  function requestPlanById(planId: string) {
    const plan = plans.find((p) => p.id === planId);
    if (plan) handleContract(plan);
  }

  function confirmContract() {
    if (!pendingPlan) return;
    if (isContactRequest(pendingPlan)) {
      /* Contact flow: show success, auto-dismiss after 2.5s */
      setContactSent(true);
      setTimeout(() => {
        setPendingPlan(null);
        setContactSent(false);
      }, 2500);
    } else {
      /* Standard contract flow: show success transition, then lift to parent.
         The delayed onActivePlanChange lets the user see the success animation
         before the tabs appear (parent auto-switches to the API tab). */
      const contractedPlan = pendingPlan;
      setContractSuccess(true);
      setTimeout(() => {
        onActivePlanChange(contractedPlan.id);
        setPendingPlan(null);
        setContractSuccess(false);
      }, 2200);
    }
  }

  function cancelContract() {
    setPendingPlan(null);
    setContactSent(false);
    setContractSuccess(false);
  }

  /* ESC closes the terms dialog first (it sits above), then the confirmation modal */
  useEffect(() => {
    if (!pendingPlan) return;
    function onKey(e: KeyboardEvent) {
      if (e.key !== 'Escape') return;
      if (termsOpen) {
        setTermsOpen(false);
        return;
      }
      setPendingPlan(null);
      setContactSent(false);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pendingPlan, termsOpen]);

  /* Card width 280px + gap xl (16px) = 296px per card · scroll 2 cards = 592px */
  function handleScrollForward() {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: 592, behavior: 'smooth' });
  }

  function handleScrollBackward() {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: -592, behavior: 'smooth' });
  }

  /* Track scroll position to toggle left/right shadow+arrow visibility +
     detecta overflow pra alternar entre justify-center (cabe) e justify-start (estoura) */
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    function check() {
      if (!el) return;
      setAtStart(el.scrollLeft <= 2);
      setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 2);
      setFitsAll(el.scrollWidth <= el.clientWidth + 2);
    }
    check();
    el.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => {
      el.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, [plans.length]);

  return (
    <>
      <div className={styles.sectionTitleGroup}>
        <h2 className={styles.sectionTitle}>{title}</h2>
        <p className={styles.sectionSubtitle}>{subtitle}</p>
      </div>
      {toolbar && <div className={styles.pricingToolbar}>{toolbar}</div>}
      <div
        className={`${styles.pricingScrollWrapper} ${atStart ? styles.pricingScrollWrapperAtStart : ''} ${atEnd ? styles.pricingScrollWrapperAtEnd : ''}`}
      >
        <button
          type="button"
          className={`${styles.pricingScrollArrow} ${styles.pricingScrollArrowLeft}`}
          onClick={handleScrollBackward}
          aria-label="Ver planos anteriores"
          tabIndex={-1}
        >
          <ChevronLeft size={20} strokeWidth={2.25} />
        </button>
        <div className={`${styles.pricingGrid} ${fitsAll ? styles.pricingGridCentered : ''} ${fluid ? styles.pricingGridFluid : ''} ${plans.length >= 5 ? styles.pricingGridDense : ''}`} ref={scrollerRef}>
        {plans.map((plan) => {
          const isFree = plan.monthlyPrice === 'Grátis';
          const isCustom = plan.monthlyPrice === 'Sob consulta' || plan.monthlyPrice === 'Em contrato';
          const showSuffix = !isFree && !isCustom;
          const isActive = plan.id === activePlanId;
          /* Once ANY plan is contracted, Basic loses its special green CTA
             and gets the standard outline style (it's already "included") */
          const hasAnyContract = activePlanId !== null;
          const isBasicAfterContract = plan.id === 'basic' && hasAnyContract && !isActive;
          const resolvedCtaClass = isBasicAfterContract
            ? styles.pricingCtaOutline
            : (plan.ctaVariant === 'primary'
              ? styles.pricingCtaPrimary
              : plan.ctaVariant === 'success'
                ? styles.pricingCtaSuccess
                : styles.pricingCtaOutline);

          return (
            <div
              key={plan.id}
              className={`${styles.pricingCard} ${plan.recommended ? styles.pricingCardRecommended : ''} ${plan.featured ? styles.pricingCardFeatured : ''} ${isActive ? styles.pricingCardActive : ''}`}
              aria-label={isActive ? `${plan.name} — plano ativo` : plan.recommended ? `${plan.name} — plano recomendado` : plan.name}
            >
              {isActive && (
                <span className={styles.pricingActiveBadge}>
                  <Check size={11} strokeWidth={3} /> Ativo
                </span>
              )}
              <div className={styles.pricingCardTop}>
                <span className={styles.pricingPlanName}>{plan.name}</span>
                {!isActive && (plan.badge ?? (plan.recommended ? 'Mais popular' : null)) && (
                  <span className={`${styles.pricingBadge} ${plan.featured || plan.badgeStrong ? styles.pricingBadgeFeatured : ''}`}>
                    {plan.badge ?? 'Mais popular'}
                  </span>
                )}
              </div>

              <div className={styles.pricingPriceBlock}>
                {plan.priceFrom ? (
                  <span className={styles.pricingPlanPriceFrom}>a partir de</span>
                ) : anyPriceFrom && (
                  /* Reserva a linha · preços alinhados quando outro card do grupo tem "a partir de" */
                  <span className={`${styles.pricingPlanPriceFrom} ${styles.pricingPlanPriceFromSpacer}`} aria-hidden="true">a partir de</span>
                )}
                <div className={styles.pricingPriceRow}>
                  <span
                    className={`${styles.pricingPlanPrice} ${isFree ? styles.pricingPlanPriceFree : ''} ${isCustom ? styles.pricingPlanPriceCustom : ''}`}
                  >
                    <PlanPrice value={plan.monthlyPrice} />
                  </span>
                  {showSuffix && (
                    <span className={styles.pricingPlanPriceSuffix}>{plan.priceSuffix ?? '/mês'}</span>
                  )}
                </div>
                {plan.priceSecondary && (
                  <span className={styles.pricingPlanPriceSecondary}>{plan.priceSecondary}</span>
                )}
              </div>

              {plan.stats && plan.stats.length > 0 && (
                <dl className={styles.pricingStats}>
                  {plan.stats.map((stat) => (
                    <div key={stat.label} className={styles.pricingStat}>
                      <dt className={styles.pricingStatLabel}>{stat.label}</dt>
                      <dd className={styles.pricingStatValue}>{stat.value}</dd>
                    </div>
                  ))}
                </dl>
              )}

              <p className={styles.pricingPlanTagline}>{plan.tagline}</p>

              {plan.features.length > 0 && (
                <div className={styles.pricingIncludes}>
                  <span className={styles.pricingIncludesLabel}>Inclui:</span>
                  <ul className={styles.pricingFeatures}>
                    {plan.features.map((feature) => (
                      <li key={feature} className={styles.pricingFeature}>
                        <span className={styles.pricingFeatureIcon}>
                          <Check size={12} strokeWidth={2.5} />
                        </span>
                        <span className={styles.pricingFeatureLabel}>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {plan.excludes && plan.excludes.length > 0 && (
                <div className={`${styles.pricingIncludes} ${styles.pricingExcludes}`}>
                  <span className={styles.pricingIncludesLabel}>Não inclui:</span>
                  <ul className={styles.pricingFeatures}>
                    {plan.excludes.map((item) => (
                      <li key={item} className={`${styles.pricingFeature} ${styles.pricingFeatureExcluded}`}>
                        <span className={styles.pricingFeatureIcon}>
                          <Minus size={12} strokeWidth={2.5} />
                        </span>
                        <span className={styles.pricingFeatureLabel}>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <button
                type="button"
                className={`${styles.pricingCta} ${isActive ? styles.pricingCtaActive : resolvedCtaClass}`}
                onClick={isActive ? undefined : () => handleContract(plan)}
                disabled={isActive}
                aria-readonly={isActive}
              >
                {isActive ? '✓ Plano Ativo' : (isBasicAfterContract ? 'Contratar' : plan.ctaLabel)}
              </button>
            </div>
          );
        })}
        </div>
        <button
          type="button"
          className={`${styles.pricingScrollArrow} ${styles.pricingScrollArrowRight}`}
          onClick={handleScrollForward}
          aria-label="Ver próximos planos"
          tabIndex={-1}
        >
          <ChevronRight size={20} strokeWidth={2.25} />
        </button>
      </div>

      {renderExtra?.(requestPlanById)}

      {/* Plan change confirmation modal — portal to body so it escapes
           all ancestor overflow/stacking contexts (sectionBlock, scroll wrapper) */}
      {pendingPlan && createPortal(
        <div
          className={styles.planModalOverlay}
          onClick={cancelContract}
          role="dialog"
          aria-modal="true"
          aria-labelledby="plan-modal-title"
        >
          <div className={styles.planModal} onClick={(e) => e.stopPropagation()}>
            {contractSuccess && pendingPlan ? (
              /* Contract confirmed — celebratory success state.
                 Auto-dismisses and triggers the tabs to appear via parent. */
              <div className={`${styles.planModalSuccess} ${styles.planModalSuccessContract}`}>
                <div className={styles.planModalSuccessSparkles} aria-hidden="true">
                  <Sparkles size={14} className={styles.planModalSparkleTl} />
                  <Sparkles size={10} className={styles.planModalSparkleTr} />
                  <Sparkles size={12} className={styles.planModalSparkleBl} />
                  <Sparkles size={8}  className={styles.planModalSparkleBr} />
                </div>
                <div className={`${styles.planModalSuccessIcon} ${styles.planModalSuccessIconContract}`}>
                  <CheckCircle2 size={40} strokeWidth={2} />
                </div>
                <h3 className={styles.planModalSuccessTitle}>
                  Plano {pendingPlan.name} contratado!
                </h3>
                <p className={styles.planModalSuccessText}>{successText}</p>
                <div className={styles.planModalSuccessProgress} aria-hidden="true">
                  <span className={styles.planModalSuccessProgressFill} />
                </div>
              </div>
            ) : contactSent ? (
              /* Contact request — success state */
              <div className={styles.planModalSuccess}>
                <div className={styles.planModalSuccessIcon}>
                  <CheckCircle2 size={40} strokeWidth={2} />
                </div>
                <h3 className={styles.planModalSuccessTitle}>Pedido enviado!</h3>
                <p className={styles.planModalSuccessText}>
                  Um email foi enviado ao consultor da Smartleader.<br />
                  Em breve entraremos em contato.
                </p>
              </div>
            ) : (
              <>
                <header className={styles.planModalHeader}>
                  {changeType === 'upgrade' && (
                    <span className={`${styles.planModalBadge} ${styles.planModalBadgeUpgrade}`}>
                      <ArrowUp size={12} strokeWidth={2.5} /> UPGRADE
                    </span>
                  )}
                  {changeType === 'downgrade' && (
                    <span className={`${styles.planModalBadge} ${styles.planModalBadgeDowngrade}`}>
                      <ArrowDown size={12} strokeWidth={2.5} /> DOWNGRADE
                    </span>
                  )}
                  {changeType === 'new' && (
                    <span className={`${styles.planModalBadge} ${styles.planModalBadgeNew}`}>
                      <Sparkles size={12} strokeWidth={2.5} /> NOVA CONTRATAÇÃO
                    </span>
                  )}
                  {changeType === 'contact' && (
                    <span className={`${styles.planModalBadge} ${styles.planModalBadgeContact}`}>
                      <Mail size={12} strokeWidth={2.5} /> CONTATO COMERCIAL
                    </span>
                  )}
                  <h3 id="plan-modal-title" className={styles.planModalTitle}>
                    {changeType === 'upgrade' && `Confirmar upgrade para o plano ${pendingPlan.name}`}
                    {changeType === 'downgrade' && `Confirmar downgrade para o plano ${pendingPlan.name}`}
                    {changeType === 'new' && `Confirmar contratação do plano ${pendingPlan.name}`}
                    {changeType === 'contact' && `Solicitar contato para o plano ${pendingPlan.name}`}
                  </h3>
                  <button
                    type="button"
                    onClick={cancelContract}
                    className={styles.planModalClose}
                    aria-label="Fechar"
                  >
                    <X size={20} />
                  </button>
                </header>

                <div className={styles.planModalBody}>
                  {changeType === 'contact' ? (
                    <>
                      <p className={styles.planModalContactIntro}>
                        O plano <strong>{pendingPlan.name}</strong> é configurado sob medida para grandes operações.
                        Volume e SLA são definidos em conversa com nosso time comercial.
                      </p>
                      <div className={styles.planModalNote}>
                        <Mail size={16} className={styles.planModalNoteIcon} />
                        <p className={styles.planModalNoteText}>
                          Ao confirmar, um email será enviado para o consultor da Smartleader e em breve entraremos em contato.
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      {activePlan ? (
                        <div className={styles.planComparison}>
                          <div className={`${styles.planComparisonCard} ${styles.planComparisonFrom}`}>
                            <span className={styles.planComparisonLabel}>Plano atual</span>
                            <strong className={styles.planComparisonName}>{activePlan.name}</strong>
                            <span className={styles.planComparisonPrice}>{activePlan.monthlyPrice}{activePlan.priceSuffix && <small> {activePlan.priceSuffix}</small>}</span>
                            {activePlan.priceSecondary && (
                              <span className={styles.planComparisonSecondary}>{activePlan.priceSecondary}</span>
                            )}
                          </div>
                          <div className={styles.planComparisonArrow} aria-hidden="true">
                            <ArrowRight size={20} strokeWidth={2.25} />
                          </div>
                          <div className={`${styles.planComparisonCard} ${styles.planComparisonTo}`}>
                            <span className={styles.planComparisonLabel}>Novo plano</span>
                            <strong className={styles.planComparisonName}>{pendingPlan.name}</strong>
                            <span className={styles.planComparisonPrice}>{pendingPlan.monthlyPrice}{pendingPlan.priceSuffix && <small> {pendingPlan.priceSuffix}</small>}</span>
                            {pendingPlan.priceSecondary && (
                              <span className={styles.planComparisonSecondary}>{pendingPlan.priceSecondary}</span>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className={`${styles.planComparisonCard} ${styles.planComparisonTo}`}>
                          <span className={styles.planComparisonLabel}>Plano selecionado</span>
                          <strong className={styles.planComparisonName}>{pendingPlan.name}</strong>
                          <span className={styles.planComparisonPrice}>{pendingPlan.monthlyPrice}{pendingPlan.priceSuffix && <small> {pendingPlan.priceSuffix}</small>}</span>
                          {pendingPlan.priceSecondary && (
                            <span className={styles.planComparisonSecondary}>{pendingPlan.priceSecondary}</span>
                          )}
                        </div>
                      )}

                      <div className={styles.planModalNote}>
                        <Sparkles size={16} className={styles.planModalNoteIcon} />
                        <p className={styles.planModalNoteText}>
                          <strong>Acesso liberado imediatamente.</strong> A cobrança fica programada para o próximo ciclo, sem interrupção do serviço.
                        </p>
                      </div>

                      {terms && (
                        <div className={styles.planModalTerms}>
                          <Checkbox checked={termsAccepted} onChange={setTermsAccepted}>
                            {terms.acceptLead}{' '}
                            <button
                              type="button"
                              className={styles.planModalTermsLink}
                              onClick={(e) => {
                                /* dentro do <label> · não alterna o checkbox */
                                e.preventDefault();
                                e.stopPropagation();
                                setTermsOpen(true);
                              }}
                            >
                              {terms.linkLabel}
                            </button>
                            .
                          </Checkbox>
                        </div>
                      )}
                    </>
                  )}
                </div>

                <footer className={styles.planModalFooter}>
                  <button
                    type="button"
                    onClick={cancelContract}
                    className={styles.planModalCancel}
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={confirmContract}
                    className={styles.planModalConfirm}
                    disabled={Boolean(terms) && changeType !== 'contact' && !termsAccepted}
                  >
                    {changeType === 'upgrade' && 'Confirmar upgrade'}
                    {changeType === 'downgrade' && 'Confirmar downgrade'}
                    {changeType === 'new' && 'Confirmar contratação'}
                    {changeType === 'contact' && 'Confirmar solicitação'}
                  </button>
                </footer>
              </>
            )}
          </div>
        </div>,
        document.body,
      )}

      {/* Condições de contratação · diálogo acima do modal de contratação
           (overlay próprio z-index 1001 · o Modal do DS fica abaixo do planModal) */}
      {pendingPlan && terms && termsOpen && createPortal(
        <div
          className={styles.planTermsOverlay}
          onClick={() => setTermsOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="plan-terms-title"
        >
          <div className={styles.planTermsDialog} onClick={(e) => e.stopPropagation()}>
            <header className={styles.planTermsHeader}>
              <h3 id="plan-terms-title" className={styles.planTermsTitle}>{terms.title}</h3>
              <button
                type="button"
                onClick={() => setTermsOpen(false)}
                className={styles.planModalClose}
                aria-label="Fechar condições"
              >
                <X size={20} />
              </button>
            </header>
            <ul className={styles.planTermsList}>
              {terms.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <footer className={styles.planTermsFooter}>
              <button type="button" className={styles.planModalCancel} onClick={() => setTermsOpen(false)}>
                Fechar
              </button>
            </footer>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}

/* =====================================================
   Roadmap / cobertura por tema (R&S). Mapa de capacidades
   agrupadas por tema, cada item "disponível agora" (check)
   ou "Em breve" (pill). Data-driven via product.roadmap.
   ===================================================== */
const ROADMAP_THEME_ICONS: Record<string, ReactNode> = {
  wand: <Wand2 size={18} strokeWidth={2} />,
  clipboard: <ClipboardCheck size={18} strokeWidth={2} />,
  brain: <Brain size={18} strokeWidth={2} />,
  shield: <ShieldCheck size={18} strokeWidth={2} />,
  globe: <Globe size={18} strokeWidth={2} />,
  message: <MessagesSquare size={18} strokeWidth={2} />,
  chart: <BarChart3 size={18} strokeWidth={2} />,
  database: <Database size={18} strokeWidth={2} />,
  plug: <Plug size={18} strokeWidth={2} />,
};

function RoadmapPanelContent({ group }: { group: RoadmapGroup }) {
  const available = group.items.filter((i) => !i.soon);
  const soon = group.items.filter((i) => i.soon);
  return (
    <>
      <div className={styles.ledgerPanelHeader}>
        <div className={styles.ledgerPanelHeadText}>
          <h3 className={styles.ledgerPanelTitle}>{group.theme}</h3>
          <span className={styles.ledgerPanelRatio}>
            <strong>{available.length}</strong> de {group.items.length} recursos no ar hoje
          </span>
        </div>
      </div>
      {available.length > 0 && (
        <>
          <div className={styles.ledgerGroupTitle}>Disponível agora</div>
          <ul className={styles.ledgerItemList}>
            {available.map((item) => (
              <li key={item.label} className={styles.ledgerItem}>
                <span className={styles.ledgerDotHave} aria-hidden="true" />
                <span className={styles.ledgerItemLabel}>{item.label}</span>
              </li>
            ))}
          </ul>
        </>
      )}
      {soon.length > 0 && (
        <>
          <div className={`${styles.ledgerGroupTitle} ${available.length > 0 ? styles.ledgerGroupTitleGap : ''}`}>Em breve</div>
          <ul className={styles.ledgerItemList}>
            {soon.map((item) => (
              <li key={item.label} className={`${styles.ledgerItem} ${styles.ledgerItemSoon}`}>
                <span className={styles.ledgerDotSoon} aria-hidden="true" />
                <span className={styles.ledgerItemLabel}>{item.label}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

/* Acento vivo por tema · uma cor base por tema (o OptionLedger deriva
   tint/fg/strong/dot, light+dark). i % 9 = mesma paleta decorativa de antes. */
const ROADMAP_ACCENT_COLORS = [
  '#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#f43f5e',
  '#14b8a6', '#d946ef', '#06b6d4', '#6366f1',
];

function RoadmapSection({ groups }: { groups: RoadmapGroup[] }) {
  const items = groups.map((group, i) => {
    const avail = group.items.filter((it) => !it.soon).length;
    return {
      id: group.theme,
      title: group.theme,
      icon: ROADMAP_THEME_ICONS[group.icon] ?? <Sparkles size={16} strokeWidth={2} />,
      color: ROADMAP_ACCENT_COLORS[i % ROADMAP_ACCENT_COLORS.length],
      meta: `${avail}/${group.items.length}`,
      content: <RoadmapPanelContent group={group} />,
    };
  });

  return (
    <>
      <div className={styles.sectionTitleGroup}>
        <h2 className={styles.sectionTitle}>O que você tem, e o que vem por aí</h2>
        <p className={styles.sectionSubtitle}>
          Todas as capacidades organizadas por tema. O que já está no ar e o que está a caminho.
        </p>
      </div>
      <OptionLedger
        aria-label="Áreas de recrutamento"
        items={items}
        className={styles.roadmapLedgerConstrain}
      />
    </>
  );
}

/* Faixa compacta de robustez/diferenciais (chips) · data-driven via product.trust. */
function TrustStrip({ items }: { items: TrustItem[] }) {
  return (
    <ul className={styles.trustStrip} aria-label="Diferenciais">
      {items.map((item) => (
        <li key={item.label} className={styles.trustChip}>
          <ShieldCheck size={14} strokeWidth={2.25} className={styles.trustChipIcon} aria-hidden="true" />
          {item.label}
        </li>
      ))}
    </ul>
  );
}

interface SmartAppDetailProps {
  product: SmartAppProduct;
  icon: ReactNode;
  onBack: () => void;
}

export default function SmartAppDetail({ product, icon, onBack }: SmartAppDetailProps) {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [showStickyBar, setShowStickyBar] = useState(false);
  const [slideIndex, setSlideIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxClosing, setLightboxClosing] = useState(false);
  /* Contract-request flow (Pesquisas): sticky bar "Contratar" opens a simple
     modal that simulates a commercial-contact request. */
  const [contractRequestOpen, setContractRequestOpen] = useState(false);
  const [contractRequestSent, setContractRequestSent] = useState(false);
  const [contractRequestClosing, setContractRequestClosing] = useState(false);

  /* Seed activePlanId so plans that arrive pre-active render as readonly:
     - 'pro'-tier products (Connector pre-contratado): first plan highlighted
     - Any plan whose ctaLabel is "Plano ativo" (Marketplace/Jornada Básico
       gratuito · sempre ativo por padrão): marca como active desde o start,
       evitando que o botão "Plano ativo" seja clicável (não há ação de
       contratar algo que já está ativo). */
  const [activePlanId, setActivePlanId] = useState<string | null>(() => {
    if (!product.pricingPlans || product.pricingPlans.length === 0) return null;
    // Pesquisas (invitePricing) · cliente precisa selecionar a faixa · começa sem ativo.
    if (product.invitePricing) return null;
    if (product.plan === 'pro') return product.pricingPlans[0].id;
    const preActive = product.pricingPlans.find((p) => p.ctaLabel === 'Plano ativo');
    return preActive ? preActive.id : null;
  });
  const [activeTab, setActiveTab] = useState<SmartAppTab>('overview');

  /* Mutable local copies of usage + billing so runtime CAP purchases
     update the UI. In production this would be server-backed. */
  const [usageData, setUsageData] = useState<UsageData | null>(product.usageData ?? null);
  const [billingData, setBillingData] = useState<BillingData | null>(product.billingData ?? null);
  /* SmartBoarding · franquia anual · usage + extrato nascem na 1ª contratação
     (mock derivado do plano) e sobrevivem a upgrade (usadas são descontadas). */
  const [admissionUsage, setAdmissionUsage] = useState<AdmissionUsageData | null>(null);
  const [admissionBilling, setAdmissionBilling] = useState<BillingData | null>(null);
  /* SIA · planos de créditos · estado mock nasce do plano ativo (Básico) e
     acompanha upgrade/recarga. Em produção vem da API de créditos. */
  const [siaPeriod, setSiaPeriod] = useState<SiaBillingPeriod>('monthly');
  const [siaCreditsOpen, setSiaCreditsOpen] = useState(false);
  const [siaPackModalOpen, setSiaPackModalOpen] = useState(false);
  /* Escolha da faixa de créditos do Pro · abre pelo card, pela tabela de faixas,
     pela calculadora ou pela aba Uso; aplica a contratação ao fechar o sucesso. */
  const [siaStepModal, setSiaStepModal] = useState<{ open: boolean; credits: number }>({ open: false, credits: SIA_MOCK_PRO_CREDITS });
  const [siaPending, setSiaPending] = useState<{ credits: number; period: SiaBillingPeriod } | null>(null);
  const [siaUsage, setSiaUsage] = useState<SiaUsageData | null>(() => {
    const plan = product.creditPricing ? findSiaPlan(activePlanId) : undefined;
    return plan ? buildSiaUsage(plan) : null;
  });
  const [siaLedger, setSiaLedger] = useState<SiaLedgerEntry[]>(() => {
    const plan = product.creditPricing ? findSiaPlan(activePlanId) : undefined;
    return plan ? buildSiaLedger(plan, buildSiaUsage(plan)) : [];
  });
  const [siaBilling, setSiaBilling] = useState<BillingData | null>(() => {
    const plan = product.creditPricing ? findSiaPlan(activePlanId) : undefined;
    return plan ? { statement: buildSiaStatement(plan, buildSiaUsage(plan)), capPackages: siaPacksAsCapPackages() } : null;
  });
  const pricingRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(
      ([entry]) => setShowStickyBar(!entry.isIntersecting),
      { threshold: 0 },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  /* Contract-request modal handlers (Pesquisas sticky bar flow) */
  function openContractRequest() {
    setContractRequestOpen(true);
    setContractRequestSent(false);
    setContractRequestClosing(false);
  }
  function closeContractRequest() {
    setContractRequestClosing(true);
    setTimeout(() => {
      setContractRequestOpen(false);
      setContractRequestClosing(false);
      setContractRequestSent(false);
    }, 250);
  }
  function submitContractRequest() {
    setContractRequestSent(true);
    /* Auto-dismiss after showing success for 2.6s */
    setTimeout(() => closeContractRequest(), 2600);
  }

  /* Escape closes the contract-request modal */
  useEffect(() => {
    if (!contractRequestOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') closeContractRequest();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [contractRequestOpen]);

  /* When a plan is contracted (transition null → id), auto-switch to API tab
     so the user immediately sees the technical payoff of contracting. */
  function handleActivePlanChange(nextId: string | null, siaCredits?: number, siaContractPeriod?: SiaBillingPeriod) {
    const wasNull = activePlanId === null;
    setActivePlanId(nextId);
    const prevSiaPlan = product.creditPricing ? findSiaPlan(activePlanId) : undefined;
    const nextSiaPlan = product.creditPricing ? findSiaPlan(nextId) : undefined;
    if (nextSiaPlan) {
      /* Créditos da empresa · faixa nova liberada na hora (cobrança proporcional · mock).
         Mantém a distribuição escolhida pelo admin e as recargas já compradas. */
      const nextUsage = buildSiaUsage(nextSiaPlan, siaCredits, siaContractPeriod);
      /* Histórico e Atividade acompanham o saldo do plano novo (mesmo consumo por usuário). */
      setSiaLedger(buildSiaLedger(nextSiaPlan, nextUsage));
      setSiaUsage((prev) => (prev
        ? {
            ...nextUsage,
            packCredits: prev.packCredits + nextUsage.packCredits,
            /* Modo escolhido pelo admin continua · limite padrão recalculado se a faixa mudou. */
            distribution: siaMonthlyCredits(prev) === siaMonthlyCredits(nextUsage)
              ? prev.distribution
              : { mode: prev.distribution.mode, defaultLimit: nextUsage.distribution.defaultLimit },
            perUser: nextUsage.perUser.map((u) => {
              const before = prev.perUser.find((p) => p.userName === u.userName);
              return before ? { ...u, enabled: before.enabled, limit: before.limit } : u;
            }),
          }
        : nextUsage));
      setSiaBilling((prev) => {
        /* Faixa maior no meio do ciclo · cobra a diferença proporcional aos dias até a
           renovação. Saindo do Básico não existe histórico pago: o extrato começa aqui. */
        const nextPrice = siaUsagePrice(nextSiaPlan, nextUsage) ?? 0;
        const prevPrice = prevSiaPlan && siaUsage ? siaUsagePrice(prevSiaPlan, siaUsage) ?? 0 : 0;
        const diff = nextPrice - prevPrice;
        const renewsAt = new Date(siaUsage?.renewsAt ?? SIA_MOCK_TODAY).getTime();
        const remaining = Math.min(1, Math.max(0, (renewsAt - new Date(SIA_MOCK_TODAY).getTime()) / (30 * 24 * 60 * 60 * 1000)));
        const prorata: BillingEntry[] = diff > 0
          ? [{
              id: `sia-upgrade-${Date.now()}`,
              date: SIA_MOCK_TODAY,
              type: 'subscription',
              description: nextUsage.period === 'annual'
                ? `${nextSiaPlan.name} anual · ${nextUsage.planCredits.toLocaleString('pt-BR')} créditos no ano · cobrança proporcional`
                : `${nextSiaPlan.name} ${nextUsage.planCredits.toLocaleString('pt-BR')} créditos por mês · cobrança proporcional`,
              amount: Math.round(diff * remaining * 100) / 100,
              addedBy: 'Ana Silva',
              status: 'pending',
              receiptUrl: '#',
            }]
          : [];
        return { statement: [...prorata, ...(prev?.statement ?? [])], capPackages: siaPacksAsCapPackages() };
      });
      if (prevSiaPlan) {
        setActiveTab('usage');
        requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
      }
    }
    const admissionPlan = product.admissionPricing ? findSmartboardingPlan(nextId) : undefined;
    if (admissionPlan) {
      if (!admissionUsage) setAdmissionUsage(buildAdmissionUsage(admissionPlan));
      setAdmissionBilling((prev) => ({
        statement: prev?.statement ?? buildAdmissionStatement(admissionPlan),
        capPackages: extraAdmissionPackages(admissionPlan),
      }));
    }
    if (wasNull && nextId !== null) {
      // Connector vai pra API; Pesquisas (sem API) vai direto pro Uso.
      setActiveTab(product.apiConfig ? 'api' : 'usage');
      requestAnimationFrame(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
    if (nextId === null) setActiveTab('overview');
  }

  /* Called from CapContractModal in BillingPanel. Adds a new statement
     entry and bumps capCalls in usage. */
  function handleCapContracted(packageId: string) {
    if (!billingData || !usageData) return;
    const pkg = billingData.capPackages.find((p) => p.id === packageId);
    if (!pkg) return;
    const now = new Date().toISOString();
    const newEntry = {
      id: `be-cap-${Date.now()}`,
      date: now,
      type: 'cap-purchase' as const,
      description: `Pacote ${pkg.name} chamadas`,
      amount: pkg.price,
      addedBy: 'Ana Silva',
      status: 'paid' as const,
      receiptUrl: '#',
    };
    setBillingData({ ...billingData, statement: [newEntry, ...billingData.statement] });
    setUsageData({ ...usageData, capCalls: usageData.capCalls + pkg.additionalCalls });
  }

  /* SmartBoarding · pacote de admissões extras (espelha handleCapContracted). */
  function handleAdmissionPackageContracted(packageId: string) {
    if (!admissionBilling || !admissionUsage) return;
    const pkg = admissionBilling.capPackages.find((p) => p.id === packageId);
    if (!pkg) return;
    const newEntry = {
      id: `sb-extra-${Date.now()}`,
      date: new Date().toISOString(),
      type: 'cap-purchase' as const,
      description: `Pacote ${pkg.name} extras`,
      amount: pkg.price,
      addedBy: 'Ana Silva',
      status: 'paid' as const,
      receiptUrl: '#',
    };
    setAdmissionBilling({ ...admissionBilling, statement: [newEntry, ...admissionBilling.statement] });
    setAdmissionUsage({ ...admissionUsage, extraAdmissions: admissionUsage.extraAdmissions + pkg.additionalCalls });
  }

  /* SIA · recarga comprada (aba Uso, Cobrança ou seção de planos). */
  function handleSiaPackPurchased(packId: string) {
    const pack = SIA_CREDIT_PACKS.find((p) => p.id === packId);
    if (!pack) return;
    setSiaUsage((prev) => (prev
      ? { ...prev, packCredits: prev.packCredits + pack.credits, packSpendThisCycle: prev.packSpendThisCycle + pack.price }
      : prev));
    setSiaBilling((prev) => (prev
      ? {
          ...prev,
          statement: [{
            id: `sia-pack-${Date.now()}`,
            date: new Date().toISOString(),
            type: 'cap-purchase',
            description: `Recarga ${pack.credits.toLocaleString('pt-BR')} créditos`,
            amount: pack.price,
            addedBy: 'Ana Silva',
            status: 'paid',
            receiptUrl: '#',
          }, ...prev.statement],
        }
      : prev));
  }

  /* SIA Pro · abre a escolha da faixa · sem faixa pedida, sugere a próxima (ou a do mock). */
  function openSiaStepModal(credits?: number) {
    const current = activeSiaPlan?.id === 'pro' && siaUsage ? siaMonthlyCredits(siaUsage) : null;
    const preset = credits ?? (current !== null ? nextSiaStep(current)?.credits ?? current : SIA_MOCK_PRO_CREDITS);
    setSiaStepModal({ open: true, credits: preset });
  }

  function closeSiaStepModal() {
    setSiaStepModal((prev) => ({ ...prev, open: false }));
    if (siaPending !== null) {
      handleActivePlanChange('pro', siaPending.credits, siaPending.period);
      setSiaPending(null);
    }
  }

  function handleSiaStepContracted(stepId: string) {
    const step = SIA_CREDIT_STEPS.find((s) => s.id === stepId);
    if (step) setSiaPending({ credits: step.credits, period: siaPeriod });
  }

  /* "Fazer upgrade" (aba Uso) · volta pra Sobre e rola até os planos. */
  function scrollToPricing() {
    setActiveTab('overview');
    requestAnimationFrame(() => {
      pricingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  const planLabel = product.plan === 'pro' ? 'Plano PRO' : 'Plano Básico';
  const isContracted = activePlanId !== null;
  const hasContractedData = Boolean(product.apiConfig && usageData && billingData);
  // Pesquisas · pay-as-you-go por convites · tem Uso + Cobrança (sem aba API).
  const invitePricing = product.invitePricing;
  const hasInviteData = Boolean(invitePricing);
  const activeAdmissionPlan = product.admissionPricing ? findSmartboardingPlan(activePlanId) : undefined;
  const hasAdmissionData = Boolean(activeAdmissionPlan && admissionUsage && admissionBilling);
  const activeSiaPlan = product.creditPricing ? findSiaPlan(activePlanId) : undefined;
  const hasSiaData = Boolean(activeSiaPlan && siaUsage);
  const showTabs = isContracted && (hasContractedData || hasInviteData || hasAdmissionData || hasSiaData);
  const media = product.mediaItems ?? [];
  const hasMedia = media.length > 0;
  const baseFeatures = product.features.filter((f) => !f.proOnly);
  const proFeatures = product.features.filter((f) => f.proOnly);

  function getYouTubeId(url: string): string | null {
    const match = url.match(/(?:v=|\/embed\/|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
    return match ? match[1] : null;
  }

  function getYouTubeEmbedUrl(url: string): string {
    const id = getYouTubeId(url);
    return id ? `https://www.youtube.com/embed/${id}` : url;
  }

  function getYouTubeThumbnail(url: string): string {
    const id = getYouTubeId(url);
    return id ? `https://img.youtube.com/vi/${id}/mqdefault.jpg` : '';
  }

  function prevSlide() {
    setSlideIndex((i) => (i === 0 ? media.length - 1 : i - 1));
  }
  function nextSlide() {
    setSlideIndex((i) => (i === media.length - 1 ? 0 : i + 1));
  }

  function openLightbox() {
    setLightboxClosing(false);
    setLightboxOpen(true);
  }

  function closeLightbox() {
    setLightboxClosing(true);
    setTimeout(() => {
      setLightboxOpen(false);
      setLightboxClosing(false);
    }, 250);
  }

  /* Keyboard navigation while lightbox is open: Esc closes, arrows navigate.
     Inline the state updates (instead of calling prevSlide/nextSlide/closeLightbox)
     so the effect doesn't need unstable function refs in its deps array. */
  useEffect(() => {
    if (!lightboxOpen || lightboxClosing) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setLightboxClosing(true);
        setTimeout(() => {
          setLightboxOpen(false);
          setLightboxClosing(false);
        }, 250);
      } else if (e.key === 'ArrowLeft' && media.length > 1) {
        setSlideIndex((i) => (i === 0 ? media.length - 1 : i - 1));
      } else if (e.key === 'ArrowRight' && media.length > 1) {
        setSlideIndex((i) => (i === media.length - 1 ? 0 : i + 1));
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen, lightboxClosing, media.length]);

  const activeMedia = hasMedia ? media[slideIndex] : null;

  const heroPlanBadgeClass = isContracted
    ? styles.heroPlanPro
    : product.plan === 'pro'
      ? styles.heroPlanPro
      : styles.heroPlanBasic;
  const heroPlanLabel = isContracted && activePlanId
    ? `Plano ${product.pricingPlans?.find((p) => p.id === activePlanId)?.name ?? planLabel}`
    : planLabel;

  const tabs: { id: SmartAppTab; label: string; icon: ReactNode }[] = [
    { id: 'overview', label: 'Sobre',    icon: <BookOpen  size={16} strokeWidth={2} /> },
    // Aba API só pra apps com apiConfig (Connector) · Pesquisas não tem API.
    ...(product.apiConfig
      ? [{ id: 'api' as SmartAppTab, label: 'API', icon: <Code size={16} strokeWidth={2} /> }]
      : []),
    { id: 'usage',    label: 'Uso',      icon: <BarChart3 size={16} strokeWidth={2} /> },
    // SIA · "Extrato" é o financeiro mensal (mensalidade + recargas).
    { id: 'billing', label: hasSiaData ? 'Extrato' : 'Cobrança', icon: <Receipt size={16} strokeWidth={2} /> },
  ];

  /* Jornada has its own palette of custom props (violet, fuchsia, pink, neon,
     gold) exposed by the .pageJornada marker class. Theming follows the user's
     global data-theme · both light and dark modes are supported. */
  const isJornada = product.id === 'jornada';

  return (
    <div
      className={`${styles.page} ${isJornada ? styles.pageJornada : ''}`}
    >
      {/* Hero */}
      <div className={`${styles.hero} ${showTabs ? styles.heroWithTabs : ''}`}>
        <div className={styles.heroContent}>
          <button className={styles.backButton} onClick={onBack} type="button">
            <ArrowLeft size={20} />
            Voltar para a lista de SmartApps
          </button>
          <div className={styles.heroInfo}>
            <div
              className={styles.heroIcon}
              style={{ '--icon-from': product.iconGradientFrom, '--icon-to': product.iconGradientTo } as React.CSSProperties}
            >
              {icon}
            </div>
            <div className={styles.heroText}>
              <div className={styles.heroTitleRow}>
                <h1 className={styles.heroTitle}>{product.name}</h1>
                <span className={`${styles.heroPlanBadge} ${heroPlanBadgeClass}`}>
                  {isContracted && <BadgeCheck size={14} />}
                  {heroPlanLabel}
                </span>
              </div>
              <p className={styles.heroTagline}>{product.tagline}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs — only appear when a plan is contracted and panel data is present */}
      {showTabs && (
        <div className={styles.tabsCard}>
          <div className={styles.tabsCardInner}>
            <div className={styles.tabsBar} role="tablist">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  className={`${styles.tabButton} ${activeTab === tab.id ? styles.tabButtonActive : ''}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div ref={sentinelRef} />

      {/* Content */}
      <div className={styles.contentArea}>
        <ContentContainer>

          {/* Overview tab — the commercial/marketing content (always rendered
              for non-contracted; becomes the 'Sobre' tab when contracted) */}
          {(!showTabs || activeTab === 'overview') && (<>

          {/* Overview block — blueprint/circuit pattern, distinct from features */}
          <section className={`${styles.sectionBlock} ${styles.sectionBlockGlow}`}>
            <svg className={styles.sectionBlockCircuit} aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="overview-circuit" x="0" y="0" width="500" height="250" patternUnits="userSpaceOnUse">
                  {/* Row 1 */}
                  <rect x="-20" y="30"  width="80" height="45" rx="10" fill="none" stroke="currentColor" strokeWidth="1" />
                  <line x1="60"  y1="53" x2="90"  y2="53" stroke="currentColor" strokeWidth="1" />
                  <rect x="90"  y="40"  width="55" height="35" rx="8"  fill="none" stroke="currentColor" strokeWidth="1" />
                  <line x1="145" y1="58" x2="175" y2="53" stroke="currentColor" strokeWidth="1" />
                  <rect x="175" y="25"  width="90" height="55" rx="12" fill="none" stroke="currentColor" strokeWidth="1" />
                  <line x1="265" y1="53" x2="300" y2="53" stroke="currentColor" strokeWidth="1" />
                  <rect x="300" y="35"  width="40" height="30" rx="7"  fill="none" stroke="currentColor" strokeWidth="1" />
                  <line x1="340" y1="50" x2="375" y2="43" stroke="currentColor" strokeWidth="1" />
                  <rect x="375" y="20"  width="70" height="45" rx="10" fill="none" stroke="currentColor" strokeWidth="1" />
                  <line x1="445" y1="43" x2="480" y2="50" stroke="currentColor" strokeWidth="1" />
                  <rect x="480" y="35"  width="40" height="30" rx="7"  fill="none" stroke="currentColor" strokeWidth="1" />
                  {/* Row 2 */}
                  <rect x="30"  y="120" width="60" height="40" rx="9"  fill="none" stroke="currentColor" strokeWidth="1" />
                  <line x1="90"  y1="140" x2="120" y2="140" stroke="currentColor" strokeWidth="1" />
                  <rect x="120" y="115" width="70" height="50" rx="11" fill="none" stroke="currentColor" strokeWidth="1" />
                  <line x1="190" y1="140" x2="230" y2="140" stroke="currentColor" strokeWidth="1" />
                  <rect x="230" y="125" width="40" height="35" rx="8"  fill="none" stroke="currentColor" strokeWidth="1" />
                  <line x1="270" y1="142" x2="300" y2="135" stroke="currentColor" strokeWidth="1" />
                  <rect x="300" y="105" width="80" height="60" rx="12" fill="none" stroke="currentColor" strokeWidth="1" />
                  <line x1="380" y1="135" x2="420" y2="140" stroke="currentColor" strokeWidth="1" />
                  <rect x="420" y="120" width="50" height="35" rx="8"  fill="none" stroke="currentColor" strokeWidth="1" />
                  {/* Row 3 */}
                  <rect x="60"  y="200" width="40" height="30" rx="7"  fill="none" stroke="currentColor" strokeWidth="1" />
                  <line x1="100" y1="215" x2="145" y2="218" stroke="currentColor" strokeWidth="1" />
                  <rect x="145" y="195" width="75" height="45" rx="10" fill="none" stroke="currentColor" strokeWidth="1" />
                  <line x1="220" y1="218" x2="260" y2="215" stroke="currentColor" strokeWidth="1" />
                  <rect x="260" y="205" width="55" height="35" rx="9"  fill="none" stroke="currentColor" strokeWidth="1" />
                  <line x1="315" y1="222" x2="355" y2="220" stroke="currentColor" strokeWidth="1" />
                  <rect x="355" y="200" width="65" height="40" rx="10" fill="none" stroke="currentColor" strokeWidth="1" />
                  <line x1="420" y1="220" x2="460" y2="215" stroke="currentColor" strokeWidth="1" />
                  <rect x="460" y="195" width="40" height="30" rx="7"  fill="none" stroke="currentColor" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#overview-circuit)" />
            </svg>
            <div className={styles.sectionBlockInner}>
              <div className={styles.sectionTitleGroup}>
                <h2 className={styles.sectionTitle}>
                  <span className={styles.sectionTitleSparkle} aria-hidden="true">
                    <Sparkles size={22} strokeWidth={1.75} />
                  </span>
                  {isJornada ? (
                    <>Dê um <span className={styles.gameHeadingAccent}>play</span> na sua gestão!</>
                  ) : product.contentTitle}
                </h2>
                <p className={styles.sectionSubtitle}>
                  {(product.contentSubtitle ?? product.tagline)
                    .split('\n')
                    .map((line, i) => (
                      <Fragment key={i}>
                        {i > 0 && <br />}
                        {line}
                      </Fragment>
                    ))}
                </p>
              </div>

          {/* Product overview: description left + media right */}
          <div className={styles.overviewRow}>
            <div className={styles.overviewText}>
              {(() => {
                const parsed = parseContentBlocks(product.contentBlocks);
                return (
                  <>
                    {parsed.highlights.length > 0 && (
                      <ul className={styles.overviewHighlights}>
                        {parsed.highlights.map((item, i) => {
                          const icon = OVERVIEW_HIGHLIGHT_ICONS[i % OVERVIEW_HIGHLIGHT_ICONS.length];
                          const accent = OVERVIEW_HIGHLIGHT_ACCENTS[i % OVERVIEW_HIGHLIGHT_ACCENTS.length];
                          return (
                            <li key={i} className={`${styles.overviewHighlight} ${styles[accent]}`}>
                              <div className={styles.overviewHighlightIcon}>
                                {icon}
                              </div>
                              <div className={styles.overviewHighlightBody}>
                                <h4 className={styles.overviewHighlightTitle}>{item.heading}</h4>
                                <p className={styles.overviewHighlightText}>{item.text}</p>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </>
                );
              })()}
            </div>

            {hasMedia && (
              <div className={styles.overviewMedia}>
                <div className={styles.mediaViewport}>
                  {media.map((item, i) => (
                    <div
                      key={item.src}
                      className={styles.slide}
                      style={{ transform: `translateX(${(i - slideIndex) * 100}%)` }}
                    >
                      {item.type === 'youtube' ? (
                        <iframe
                          className={styles.slideMedia}
                          src={getYouTubeEmbedUrl(item.src)}
                          title={item.alt ?? 'Vídeo'}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      ) : item.type === 'video' ? (
                        <video
                          className={styles.slideMedia}
                          autoPlay
                          muted
                          loop
                          playsInline
                          controls
                        >
                          <source src={item.src} />
                        </video>
                      ) : (
                        <img
                          className={`${styles.slideMedia} ${styles.slideMediaClickable}`}
                          src={item.src}
                          alt={item.alt ?? ''}
                          onClick={openLightbox}
                        />
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    className={styles.slideExpandBtn}
                    onClick={openLightbox}
                    aria-label="Expandir mídia"
                  >
                    <Maximize2 size={16} strokeWidth={2.25} />
                  </button>
                  {media.length > 1 && (
                    <>
                      <button className={`${styles.mediaArrow} ${styles.mediaArrowLeft}`} onClick={prevSlide} type="button" aria-label="Anterior">
                        <ChevronLeft size={20} />
                      </button>
                      <button className={`${styles.mediaArrow} ${styles.mediaArrowRight}`} onClick={nextSlide} type="button" aria-label="Próximo">
                        <ChevronRight size={20} />
                      </button>
                    </>
                  )}
                </div>
                {media.length > 1 && (
                  <div className={styles.filmstrip}>
                    {media.map((item, i) => (
                      <button
                        key={i}
                        className={`${styles.thumb} ${i === slideIndex ? styles.thumbActive : ''}`}
                        onClick={() => setSlideIndex(i)}
                        type="button"
                        aria-label={`Slide ${i + 1}`}
                      >
                        {item.type === 'video' ? (
                          <>
                            <video
                              className={styles.thumbImg}
                              src={item.src}
                              preload="metadata"
                              muted
                              playsInline
                            />
                            <span className={styles.thumbPlayBadge} aria-hidden="true">
                              <Play size={12} fill="currentColor" strokeWidth={0} />
                            </span>
                          </>
                        ) : (
                          <img
                            src={item.type === 'youtube' ? getYouTubeThumbnail(item.src) : item.src}
                            alt=""
                            className={styles.thumbImg}
                          />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
            </div>
          </section>

          {product.trust && product.trust.length > 0 && <TrustStrip items={product.trust} />}

          {/* Features block — soft gradient background with subtle pattern.
             Hidden em produtos cuja narrativa já é coberta por callout dedicado
             + pricing · Marketplace (Ciclo da Recompensa) e SIA (Copiloto Callout). */}
          {product.id !== 'marketplace' && product.id !== 'sia' && (
            <section className={`${styles.sectionBlock} ${styles.sectionBlockSoft}`}>
              <div className={styles.sectionBlockPattern} aria-hidden="true" />
              <div className={styles.sectionBlockInner}>
                <div className={styles.sectionTitleGroup}>
                  <h2 className={styles.sectionTitle}>
                    {product.featuresTitle ?? 'Recursos que turbinam seus dashboards'}
                  </h2>
                  <p className={styles.sectionSubtitle}>
                    {product.featuresSubtitle ?? 'Tudo que você precisa para integrar, consumir e monitorar seus dados com confiança.'}
                  </p>
                </div>
                <FeatureGrid features={baseFeatures} />
              </div>
            </section>
          )}

          {/* Roadmap / cobertura por tema — capacidades agrupadas
             (disponível agora + Em breve) + faixa de robustez. Só renderiza
             para produtos que declaram roadmap (hoje: R&S). */}
          {product.roadmap && product.roadmap.length > 0 && (
            <section className={`${styles.sectionBlock} ${styles.sectionBlockMesh}`}>
              <div className={styles.sectionBlockInner}>
                <RoadmapSection groups={product.roadmap} />
              </div>
            </section>
          )}

          {/* Product-specific callouts · placed BEFORE pricing so narrative
             comes before price. Marketplace gets Ciclo da Recompensa;
             Jornada gets Game Callout · both now coexist with PricingSection. */}
          {product.id === 'marketplace' && (
            <section className={`${styles.sectionBlock} ${styles.sectionBlockFlush}`}>
              <MarketplaceCycleCallout />
            </section>
          )}
          {product.id === 'jornada' && (
            <section className={`${styles.sectionBlock} ${styles.sectionBlockFlush}`}>
              <JornadaGameCallout />
            </section>
          )}
          {product.id === 'sia' && (
            <section className={`${styles.sectionBlock} ${styles.sectionBlockFlush}`}>
              <SiaCopilotCallout />
            </section>
          )}

          {/* Pesquisas · mantém o voice callout existente E os planos (cards
             com Ativar, mesmo modelo do Connector) entram logo abaixo. */}
          {product.id === 'pesquisas' ? (
            <>
              <section className={`${styles.sectionBlock} ${styles.sectionBlockFlush}`}>
                <PesquisasVoiceCallout />
              </section>
              {product.pricingPlans && product.pricingPlans.length > 0 && (
                <section className={`${styles.sectionBlock} ${styles.sectionBlockPlain}`}>
                  <div className={styles.sectionBlockInner}>
                    <PricingSection
                      plans={product.pricingPlans}
                      activePlanId={activePlanId}
                      onActivePlanChange={handleActivePlanChange}
                      title="Escolha a faixa do seu plano"
                      subtitle="Você ativa uma faixa e paga no mínimo o valor dela, mesmo enviando menos convites. As features são as mesmas em todas as faixas · muda só o volume de convites do mês."
                    />
                  </div>
                </section>
              )}
            </>
          ) : product.pricingPlans && product.pricingPlans.length > 0 ? (
            <section ref={pricingRef} className={`${styles.sectionBlock} ${styles.sectionBlockPlain} ${styles.sectionBlockAnchor}`}>
              <div className={styles.sectionBlockInner}>
                <PricingSection
                  plans={product.creditPricing ? toSiaPricingPlans(siaPeriod) : product.pricingPlans}
                  activePlanId={activePlanId}
                  onActivePlanChange={handleActivePlanChange}
                  title={product.pricingTitle}
                  subtitle={product.pricingSubtitle}
                  {...(product.creditPricing && {
                    toolbar: (
                      <>
                        <SegmentedControl<SiaBillingPeriod>
                          ariaLabel="Período de cobrança"
                          value={siaPeriod}
                          onChange={setSiaPeriod}
                          options={[
                            { value: 'monthly', label: 'Mensal' },
                            { value: 'annual', label: `Anual · ${SIA_ANNUAL_DISCOUNT_LABEL}` },
                          ]}
                        />
                        <span className={styles.pricingToolbarHelp}>
                          <HelpIcon text={SIA_CREDIT_DEFINITION.plain} supportingText={SIA_CREDIT_DEFINITION.short} ariaLabel="O que é um crédito" />
                          <button type="button" className={styles.pricingToolbarLink} onClick={() => setSiaCreditsOpen(true)}>
                            Como funcionam os créditos
                          </button>
                        </span>
                      </>
                    ),
                    renderExtra: (requestPlan: (planId: string) => void) => (
                      <SiaPricingExtras
                        activePlanId={activePlanId}
                        activeCredits={activeSiaPlan?.id === 'pro' && siaUsage && siaUsage.period === siaPeriod ? siaMonthlyCredits(siaUsage) : null}
                        onRequestPlan={requestPlan}
                        onChooseCredits={openSiaStepModal}
                        onPackPurchased={handleSiaPackPurchased}
                      />
                    ),
                    onPlanCta: (planId: string) => {
                      if (planId !== 'pro') return false;
                      openSiaStepModal();
                      return true;
                    },
                    successText: 'Plano ativo. Vamos levar você para a gestão de uso, com o saldo de créditos da empresa.',
                    terms: SIA_CONTRACT_TERMS,
                    fluid: true,
                  })}
                  {...(product.admissionPricing && {
                    renderExtra: (requestPlan: (planId: string) => void) => (
                      <SmartboardingPricingExtras onRequestPlan={requestPlan} />
                    ),
                    successText: 'Seu SmartBoarding está ativo. Vamos levar você para a gestão de uso, com a franquia do ciclo e as admissões extras.',
                    terms: SMARTBOARDING_CONTRACT_TERMS,
                    fluid: true,
                  })}
                />
              </div>
            </section>
          ) : (
            proFeatures.length > 0 && (
              <section className={`${styles.sectionBlock} ${styles.sectionBlockPlain}`}>
                <div className={styles.sectionBlockInner}>
                  <div className={styles.proCallout}>
                    <div className={styles.proCalloutHeader}>
                      <div className={styles.proCalloutIconWrapper}>
                        <Sparkles size={18} />
                      </div>
                      <span className={styles.proCalloutTitle}>Desbloqueie com o Plano PRO</span>
                    </div>
                    <p className={styles.proCalloutDescription}>
                      Tenha acesso a recursos avançados e leve sua gestão ao próximo nível.
                    </p>
                    <div className={styles.proPills}>
                      {proFeatures.map((f) => (
                        <span key={f.label} className={styles.proPill}>
                          <Lock size={10} className={styles.proPillIcon} />
                          {f.label}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            )
          )}

          {/* FAQ block (Connector) OR Steps block (others) */}
          <section className={`${styles.sectionBlock} ${styles.sectionBlockTinted}`}>
            <div className={styles.sectionBlockInner}>
              {product.faq && product.faq.length > 0 ? (
                <FaqSection items={product.faq} />
              ) : (
                <>
                  <div className={styles.sectionTitleGroup}>
                    <h2 className={styles.sectionTitle}>Pronto em 3 passos</h2>
                    <p className={styles.sectionSubtitle}>
                      Da configuração ao primeiro dashboard integrado em minutos.
                    </p>
                  </div>
                  <div className={styles.stepsFlow}>
                    {product.steps.map((step, i) => (
                      <div key={step} className={styles.stepItem}>
                        <div className={styles.stepNumber}>{i + 1}</div>
                        <p className={styles.stepLabel}>{step}</p>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </section>

          </>)}

          {/* API tab — endpoints, base URL, auth */}
          {showTabs && activeTab === 'api' && product.apiConfig && (
            <ApiPanel apiConfig={product.apiConfig} />
          )}

          {/* Usage tab — KPIs, charts, per-endpoint breakdown (Connector) */}
          {showTabs && activeTab === 'usage' && usageData && product.apiConfig && billingData && (
            <UsagePanel
              usage={usageData}
              endpoints={product.apiConfig.endpoints}
              capPackages={billingData.capPackages}
              onCapContracted={handleCapContracted}
            />
          )}

          {/* Usage tab — convites no mês + faixa (Pesquisas pay-as-you-go) */}
          {showTabs && activeTab === 'usage' && invitePricing && (
            <InviteUsagePanel
              tiers={invitePricing.tiers}
              usage={invitePricing.usage}
              plans={product.pricingPlans ?? []}
              activePlanId={activePlanId}
              onUpgrade={() => setActiveTab('overview')}
            />
          )}

          {/* SIA · saldo da empresa e distribuição dos créditos */}
          {showTabs && activeTab === 'usage' && activeSiaPlan && siaUsage && (
            <SiaUsagePanel
              plan={activeSiaPlan}
              usage={siaUsage}
              ledger={siaLedger}
              onUsageChange={setSiaUsage}
              onBuyPacks={() => setSiaPackModalOpen(true)}
              onChooseCredits={openSiaStepModal}
            />
          )}

          {/* SIA · histórico de ações (débitos por ação, usuário e módulo) no fim do Uso */}
          {showTabs && activeTab === 'usage' && activeSiaPlan && (
            <div className={styles.siaLedgerSpacer}>
              <SiaLedgerPanel entries={siaLedger} />
            </div>
          )}

          {/* SIA · extrato financeiro mensal (mensalidade + recargas, recibo) */}
          {showTabs && activeTab === 'billing' && activeSiaPlan && siaUsage && siaBilling && (
            <SiaBillingPanel
              plan={activeSiaPlan}
              usage={siaUsage}
              statement={siaBilling.statement}
              onBuyPacks={() => setSiaPackModalOpen(true)}
              onUpgrade={() => openSiaStepModal()}
            />
          )}

          {/* Usage tab — franquia anual + admissões extras (SmartBoarding) */}
          {showTabs && activeTab === 'usage' && activeAdmissionPlan && admissionUsage && admissionBilling && (
            <AdmissionUsagePanel
              plan={activeAdmissionPlan}
              usage={admissionUsage}
              packages={admissionBilling.capPackages}
              onPackageContracted={handleAdmissionPackageContracted}
              onUpgrade={scrollToPricing}
            />
          )}

          {/* Billing tab — extrato + pacotes de admissões extras (SmartBoarding) */}
          {showTabs && activeTab === 'billing' && activeAdmissionPlan && admissionBilling && (
            <BillingPanel
              billing={admissionBilling}
              onCapContracted={handleAdmissionPackageContracted}
              packageTypeLabel="Admissões extras"
              packageCtaLabel="Contratar admissões extras"
              hidePackageCta={admissionBilling.capPackages.length === 0}
              packageModalCopy={EXTRA_PACKAGE_MODAL_COPY}
            />
          )}

          {/* Billing tab — statement table, CAP purchase (Connector) */}
          {showTabs && activeTab === 'billing' && billingData && (
            <BillingPanel
              billing={billingData}
              onCapContracted={handleCapContracted}
            />
          )}

          {/* Billing tab — extrato mensal + recibo (Pesquisas pay-as-you-go) */}
          {showTabs && activeTab === 'billing' && invitePricing && (
            <InviteBillingPanel
              statement={invitePricing.statement}
              usage={invitePricing.usage}
              appName={product.name}
            />
          )}
        </ContentContainer>
      </div>

      {product.creditPricing && (
        <>
          <SiaCreditsModal open={siaCreditsOpen} onClose={() => setSiaCreditsOpen(false)} />
          <CapContractModal
            open={siaPackModalOpen}
            packages={siaPacksAsCapPackages()}
            onClose={() => setSiaPackModalOpen(false)}
            onContracted={handleSiaPackPurchased}
            terms={SIA_PACK_TERMS}
            renderSuccess={(name) => <PackSuccess name={name} />}
            {...SIA_PACK_MODAL_COPY}
          />
          <CapContractModal
            open={siaStepModal.open}
            packages={siaStepsAsCapPackages(siaPeriod)}
            initialPackageId={`sia-sub-${siaStepModal.credits}`}
            priceSuffix="/mês"
            showUnitLine={false}
            variant="table"
            headerType="horizontalLeftAligned"
            tableHeaders={siaPeriod === 'annual'
              ? { name: 'Créditos no ano', detail: 'Por crédito', price: 'Por mês (anual)' }
              : { name: 'Créditos por mês', detail: 'Por crédito', price: 'Por mês' }}
            currentPackageId={activeSiaPlan?.id === 'pro' && siaUsage && siaUsage.period === siaPeriod ? `sia-sub-${siaMonthlyCredits(siaUsage)}` : undefined}
            footnote={`Precisa de mais de ${SIA_CREDIT_STEPS[SIA_CREDIT_STEPS.length - 1].credits.toLocaleString('pt-BR')} créditos por mês? Fale com um consultor sobre o Enterprise.`}
            onClose={closeSiaStepModal}
            onContracted={handleSiaStepContracted}
            terms={SIA_CONTRACT_TERMS}
            successTitle="Créditos contratados!"
            renderSuccess={(name) => (
              <>
                <strong>{name} créditos {siaPeriod === 'annual' ? 'no ano' : 'por mês'}</strong> já estão no saldo da empresa
                {siaPeriod === 'annual' ? ', para usar como quiser até a renovação' : ''}. Na aba Uso você escolhe a distribuição:
                {' '}piloto automático ou controle por usuário.
              </>
            )}
            {...SIA_SUBSCRIPTION_MODAL_COPY[siaPeriod]}
          />
        </>
      )}

      {/* Media lightbox — portal to body so it covers full viewport */}
      {lightboxOpen && activeMedia && createPortal(
        <div
          className={`${styles.lightboxOverlay} ${lightboxClosing ? styles.lightboxOverlayClosing : ''}`}
          onClick={closeLightbox}
          role="dialog"
          aria-modal="true"
          aria-label="Visualização ampliada da mídia"
        >
          <button
            type="button"
            className={styles.lightboxClose}
            onClick={closeLightbox}
            aria-label="Fechar"
          >
            <X size={24} strokeWidth={2.25} />
          </button>
          {media.length > 1 && (
            <>
              <button
                type="button"
                className={`${styles.lightboxArrow} ${styles.lightboxArrowLeft}`}
                onClick={(e) => { e.stopPropagation(); prevSlide(); }}
                aria-label="Anterior"
              >
                <ChevronLeft size={28} strokeWidth={2.25} />
              </button>
              <button
                type="button"
                className={`${styles.lightboxArrow} ${styles.lightboxArrowRight}`}
                onClick={(e) => { e.stopPropagation(); nextSlide(); }}
                aria-label="Próximo"
              >
                <ChevronRight size={28} strokeWidth={2.25} />
              </button>
            </>
          )}
          <div
            className={`${styles.lightboxStage} ${lightboxClosing ? styles.lightboxStageClosing : ''}`}
            onClick={(e) => e.stopPropagation()}
          >
            {activeMedia.type === 'youtube' ? (
              <div className={styles.lightboxIframeWrap}>
                <iframe
                  className={styles.lightboxIframe}
                  src={getYouTubeEmbedUrl(activeMedia.src)}
                  title={activeMedia.alt ?? 'Vídeo'}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : activeMedia.type === 'video' ? (
              <video
                className={styles.lightboxMedia}
                autoPlay
                loop
                playsInline
                controls
              >
                <source src={activeMedia.src} />
              </video>
            ) : (
              <img
                className={styles.lightboxMedia}
                src={activeMedia.src}
                alt={activeMedia.alt ?? ''}
              />
            )}
          </div>
          {media.length > 1 && (
            <div className={styles.lightboxCounter} aria-hidden="true">
              {slideIndex + 1} / {media.length}
            </div>
          )}
        </div>,
        document.body,
      )}

      {/* Sticky CTA Bar — hidden when product has its own pricing grid
          (e.g., Smart Connector), or when the user is browsing a non-overview tab */}
      {!product.pricingPlans && (!showTabs || activeTab === 'overview') && (
        <div className={`${styles.stickyBar} ${showStickyBar ? styles.stickyBarVisible : ''}`}>
          <div className={styles.stickyBarInner}>
            <div className={styles.stickyBarLeft}>
              <span className={styles.stickyBarName}>{product.name}</span>
              <span className={`${styles.stickyBarBadge} ${product.plan === 'pro' ? styles.stickyBarBadgePro : ''}`}>
                {planLabel}
              </span>
            </div>
            <div className={styles.stickyBarActions}>
              {product.id === 'pesquisas' ? (
                /* Pesquisas: ao ativar uma faixa, vira "Gerenciar usuários".
                   Sem faixa ativa, "Contratar" abre o contato comercial. */
                isContracted ? (
                  <button className={styles.ctaOutline} type="button">Gerenciar usuários</button>
                ) : (
                  <button
                    className={styles.ctaPrimary}
                    type="button"
                    onClick={openContractRequest}
                  >
                    Contratar
                  </button>
                )
              ) : isContracted ? (
                <button className={styles.ctaOutline} type="button">Gerenciar usuários</button>
              ) : (
                <>
                  <button className={styles.ctaOutline} type="button">Solicitar contato</button>
                  <button className={styles.ctaPrimary} type="button">Contratar</button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Contract-request modal (Pesquisas) */}
      {contractRequestOpen && createPortal(
        <div
          className={`${styles.contractReqOverlay} ${contractRequestClosing ? styles.contractReqOverlayClosing : ''}`}
          onClick={closeContractRequest}
          role="dialog"
          aria-modal="true"
          aria-labelledby="contract-req-title"
        >
          <div
            className={`${styles.contractReqModal} ${contractRequestClosing ? styles.contractReqModalClosing : ''}`}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className={styles.contractReqClose}
              onClick={closeContractRequest}
              aria-label="Fechar"
            >
              <X size={18} />
            </button>

            {contractRequestSent ? (
              <div className={styles.contractReqSuccess}>
                <div className={styles.contractReqSuccessIcon}>
                  <CheckCircle2 size={44} strokeWidth={2} />
                </div>
                <h3 id="contract-req-title" className={styles.contractReqTitle}>
                  Pedido enviado!
                </h3>
                <p className={styles.contractReqText}>
                  Um email foi enviado ao nosso time comercial. Em breve entraremos em contato para confirmar os detalhes da contratação.
                </p>
              </div>
            ) : (
              <div className={styles.contractReqBody}>
                <div className={styles.contractReqIcon}>
                  <Mail size={22} strokeWidth={2} />
                </div>
                <h3 id="contract-req-title" className={styles.contractReqTitle}>
                  Contratar o Plano Pro de {product.name}
                </h3>
                <p className={styles.contractReqText}>
                  Ao confirmar, nosso time comercial recebe um email com o seu pedido e entra em contato para ativar o Plano Pro e esclarecer qualquer dúvida sobre condições e prazos.
                </p>
                <div className={styles.contractReqActions}>
                  <button
                    type="button"
                    className={styles.ctaOutline}
                    onClick={closeContractRequest}
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    className={styles.ctaPrimary}
                    onClick={submitContractRequest}
                  >
                    Confirmar pedido
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}
