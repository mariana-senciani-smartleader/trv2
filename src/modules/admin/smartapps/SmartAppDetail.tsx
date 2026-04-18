import { useState, useEffect, useRef, type ReactNode } from 'react';
import {
  Activity,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BadgeCheck,
  BarChart3,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Code,
  Lock,
  Mail,
  Maximize2,
  Play,
  Receipt,
  RefreshCw,
  Share2,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { createPortal } from 'react-dom';
import ContentContainer from '../../../components/layout/ContentContainer';
import type { BillingData, FaqItem, FeatureVisual, PricingPlan, SmartAppFeature, SmartAppProduct, UsageData } from './data';
import ApiPanel from './panels/ApiPanel';
import UsagePanel from './panels/UsagePanel';
import BillingPanel from './panels/BillingPanel';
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
          Tudo que você precisa saber antes de contratar a Smart Connector API.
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

const FEATURE_VARIANT_CLASS: Record<FeatureVisual, string> = {
  bi:        'featureVisualBi',
  code:      'featureVisualCode',
  realtime:  'featureVisualRealtime',
  monitor:   'featureVisualMonitor',
  security:  'featureVisualSecurity',
  sync:      'featureVisualSync',
  insight:   'featureVisualBi',
  game:      'featureVisualRealtime',
  assistant: 'featureVisualBi',
  shop:      'featureVisualMonitor',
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
    default:
      return null;
  }
}

function FeatureGrid({ features }: { features: SmartAppFeature[] }) {
  const richFeatures = features.filter((f) => f.title && f.description && f.visual);

  /* Use rich layout when at least one feature has full metadata */
  if (richFeatures.length > 0) {
    return (
      <div className={styles.richFeatureGrid}>
        {features.map((feature, idx) => {
          if (feature.title && feature.description && feature.visual) {
            const variantClass = FEATURE_VARIANT_CLASS[feature.visual];
            /* First two cards are featured (larger, top row) */
            const featured = idx < 2;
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
}

function PricingSection({ plans, activePlanId, onActivePlanChange }: PricingSectionProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  /* Plan contract flow — active plan is now controlled by parent */
  const [pendingPlan, setPendingPlan] = useState<PricingPlan | null>(null);
  const [contactSent, setContactSent] = useState(false);
  const [contractSuccess, setContractSuccess] = useState(false);

  const activePlan = activePlanId ? plans.find((p) => p.id === activePlanId) ?? null : null;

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
    if (plan.id === activePlanId) return;
    setPendingPlan(plan);
    setContactSent(false);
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

  /* ESC key closes the confirmation modal */
  useEffect(() => {
    if (!pendingPlan) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setPendingPlan(null);
        setContactSent(false);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pendingPlan]);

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

  /* Track scroll position to toggle left/right shadow+arrow visibility */
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    function check() {
      if (!el) return;
      setAtStart(el.scrollLeft <= 2);
      setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 2);
    }
    check();
    el.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => {
      el.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, []);

  return (
    <>
      <div className={styles.sectionTitleGroup}>
        <h2 className={styles.sectionTitle}>Planos feitos para cada volume</h2>
        <p className={styles.sectionSubtitle}>
          Comece grátis, escale quando precisar. Sem surpresas, sem taxas escondidas.
        </p>
      </div>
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
        <div className={styles.pricingGrid} ref={scrollerRef}>
        {plans.map((plan) => {
          const isFree = plan.monthlyPrice === 'Grátis';
          const isCustom = plan.monthlyPrice === 'Sob consulta';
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
              className={`${styles.pricingCard} ${plan.recommended ? styles.pricingCardRecommended : ''} ${isActive ? styles.pricingCardActive : ''}`}
              aria-label={isActive ? `${plan.name} — plano ativo` : plan.recommended ? `${plan.name} — plano recomendado` : plan.name}
            >
              {isActive && (
                <span className={styles.pricingActiveBadge}>
                  <Check size={11} strokeWidth={3} /> Ativo
                </span>
              )}
              <div className={styles.pricingCardTop}>
                <span className={styles.pricingPlanName}>{plan.name}</span>
                {plan.recommended && !isActive && (
                  <span className={styles.pricingBadge}>Mais popular</span>
                )}
              </div>

              <div className={styles.pricingPriceBlock}>
                <div className={styles.pricingPriceRow}>
                  <span
                    className={`${styles.pricingPlanPrice} ${isFree ? styles.pricingPlanPriceFree : ''} ${isCustom ? styles.pricingPlanPriceCustom : ''}`}
                  >
                    {plan.monthlyPrice}
                  </span>
                  {showSuffix && (
                    <span className={styles.pricingPlanPriceSuffix}>/mês</span>
                  )}
                </div>
                {plan.priceSecondary && (
                  <span className={styles.pricingPlanPriceSecondary}>{plan.priceSecondary}</span>
                )}
              </div>

              <p className={styles.pricingPlanTagline}>{plan.tagline}</p>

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
                <p className={styles.planModalSuccessText}>
                  Seu acesso foi liberado. Vamos levar você para a área técnica
                  para começar a integração.
                </p>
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
                            <span className={styles.planComparisonPrice}>{activePlan.monthlyPrice}</span>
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
                            <span className={styles.planComparisonPrice}>{pendingPlan.monthlyPrice}</span>
                            {pendingPlan.priceSecondary && (
                              <span className={styles.planComparisonSecondary}>{pendingPlan.priceSecondary}</span>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className={`${styles.planComparisonCard} ${styles.planComparisonTo}`}>
                          <span className={styles.planComparisonLabel}>Plano selecionado</span>
                          <strong className={styles.planComparisonName}>{pendingPlan.name}</strong>
                          <span className={styles.planComparisonPrice}>{pendingPlan.monthlyPrice}</span>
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
    </>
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

  /* Seed activePlanId from product.plan so products that arrive pre-contracted
     (plan: 'pro') open directly in the contracted experience with the first
     plan highlighted. For 'basic' products, user must contract in-session. */
  const [activePlanId, setActivePlanId] = useState<string | null>(() =>
    product.plan === 'pro' && product.pricingPlans?.[0]
      ? product.pricingPlans[0].id
      : null,
  );
  const [activeTab, setActiveTab] = useState<SmartAppTab>('overview');

  /* Mutable local copies of usage + billing so runtime CAP purchases
     update the UI. In production this would be server-backed. */
  const [usageData, setUsageData] = useState<UsageData | null>(product.usageData ?? null);
  const [billingData, setBillingData] = useState<BillingData | null>(product.billingData ?? null);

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

  /* When a plan is contracted (transition null → id), auto-switch to API tab
     so the user immediately sees the technical payoff of contracting. */
  function handleActivePlanChange(nextId: string | null) {
    const wasNull = activePlanId === null;
    setActivePlanId(nextId);
    if (wasNull && nextId !== null) {
      setActiveTab('api');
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

  const planLabel = product.plan === 'pro' ? 'Plano PRO' : 'Plano Básico';
  const isContracted = activePlanId !== null;
  const hasContractedData = Boolean(product.apiConfig && usageData && billingData);
  const showTabs = isContracted && hasContractedData;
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
    { id: 'api',      label: 'API',      icon: <Code      size={16} strokeWidth={2} /> },
    { id: 'usage',    label: 'Uso',      icon: <BarChart3 size={16} strokeWidth={2} /> },
    { id: 'billing',  label: 'Cobrança', icon: <Receipt   size={16} strokeWidth={2} /> },
  ];

  return (
    <div className={styles.page}>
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
                  {product.contentTitle}
                </h2>
                <p className={styles.sectionSubtitle}>
                  Sincronização automática com o sistema de folha mantém sua base de colaboradores sempre atualizada. Endpoints REST disponibilizam dados para consumo em ferramentas de BI ou sistemas proprietários, com monitoramento de volume incluso no plano contratado.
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

          {/* Features block — soft gradient background with subtle pattern */}
          <section className={`${styles.sectionBlock} ${styles.sectionBlockSoft}`}>
            <div className={styles.sectionBlockPattern} aria-hidden="true" />
            <div className={styles.sectionBlockInner}>
              <div className={styles.sectionTitleGroup}>
                <h2 className={styles.sectionTitle}>Recursos que turbinam seus dashboards</h2>
                <p className={styles.sectionSubtitle}>
                  Tudo que você precisa para integrar, consumir e monitorar seus dados com confiança.
                </p>
              </div>
              <FeatureGrid features={baseFeatures} />
            </div>
          </section>

          {/* Pricing block (Connector) OR Pro callout (others) */}
          {product.pricingPlans && product.pricingPlans.length > 0 ? (
            <section className={`${styles.sectionBlock} ${styles.sectionBlockPlain}`}>
              <div className={styles.sectionBlockInner}>
                <PricingSection
                  plans={product.pricingPlans}
                  activePlanId={activePlanId}
                  onActivePlanChange={handleActivePlanChange}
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

          {/* Usage tab — KPIs, charts, per-endpoint breakdown */}
          {showTabs && activeTab === 'usage' && usageData && product.apiConfig && billingData && (
            <UsagePanel
              usage={usageData}
              endpoints={product.apiConfig.endpoints}
              capPackages={billingData.capPackages}
              onCapContracted={handleCapContracted}
            />
          )}

          {/* Billing tab — statement table, CAP purchase */}
          {showTabs && activeTab === 'billing' && billingData && (
            <BillingPanel
              billing={billingData}
              onCapContracted={handleCapContracted}
            />
          )}
        </ContentContainer>
      </div>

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
              {isContracted ? (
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
    </div>
  );
}
