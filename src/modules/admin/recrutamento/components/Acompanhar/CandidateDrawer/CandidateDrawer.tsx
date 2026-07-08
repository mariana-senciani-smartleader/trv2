import { useEffect, useRef, useState } from 'react';
import type { MouseEvent as ReactMouseEvent } from 'react';
import { createPortal } from 'react-dom';
import { Avatar, Badge, Button, Icon, Tabs, Tag } from '@smartleader/ui';
import { type Candidate, candidateColumnId, compatibilityColor } from '../../../data/candidates';
import type { CandidateDetail } from '../../../data/candidate-detail';
import { FavoriteStar } from '../../common/FavoriteStar';
import { TRACKING_STAGES, APROVADOS_COLUMN_ID, getColumnLabel } from '../../../data/tracking-stages';
import { useDismissable } from '../../../hooks/useDismissable';
import { InformacoesPessoaisSection } from './sections/InformacoesPessoaisSection';
import { ExperienciaSection } from './sections/ExperienciaSection';
import { EducacaoSection } from './sections/EducacaoSection';
import { CertificacoesSection } from './sections/CertificacoesSection';
import { HabilidadesSection } from './sections/HabilidadesSection';
import { IdiomasSection } from './sections/IdiomasSection';
import { RedesSociaisSection } from './sections/RedesSociaisSection';
import { HistoricoTab } from './HistoricoTab';
import { AnotacoesTab } from './AnotacoesTab';
import { ArquivosTab } from './ArquivosTab';
import styles from './CandidateDrawer.module.css';

type DrawerTab = 'perfil' | 'historico' | 'anotacoes' | 'arquivos';

const TABS: { id: DrawerTab; label: string }[] = [
  { id: 'perfil', label: 'Perfil' },
  { id: 'historico', label: 'Histórico' },
  { id: 'anotacoes', label: 'Anotações' },
  { id: 'arquivos', label: 'Arquivos' },
];

/* Items pro Tabs do sml-ui · o Tabs é keyed por label (não id). */
const TAB_ITEMS = TABS.map((t) => ({ label: t.label }));

export interface CandidateDrawerProps {
  candidate: Candidate | null;
  detail: CandidateDetail | null;
  jobTitle: string;
  hasPrev: boolean;
  hasNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
  onMoveToStage: (id: string, columnId: string) => void;
  onDisqualify: (id: string) => void;
  /** Abre o modal de seleção de colaborador pra adicionar a indicação. */
  onAddReferral: (id: string) => void;
  /** Remove a indicação (limpa referral + referredBy). */
  onRemoveReferral: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onUpdateDetail: (id: string, partial: Partial<CandidateDetail>) => void;
  onUpdateCandidate: (id: string, partial: Partial<Candidate>) => void;
}

function initialsOf(name: string): string {
  const parts = name.split(' ').filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function formatBRL(n?: number): string {
  return n == null ? '' : `R$ ${n.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
}

const MENU_WIDTH = 240;

interface DrawerBodyProps {
  candidate: Candidate;
  detail: CandidateDetail;
  onUpdateDetail: (id: string, partial: Partial<CandidateDetail>) => void;
  onUpdateCandidate: (id: string, partial: Partial<Candidate>) => void;
}

/* Tabs + conteúdo do perfil · no CandidateDrawer é montado com `key={candidate.id}`,
   então trocar de candidato (↑↓) ou reabrir reseta a tab pra "Perfil" e as seções
   pro modo leitura sem precisar de efeito de reset. */
function DrawerBody({
  candidate: c,
  detail: d,
  onUpdateDetail,
  onUpdateCandidate,
}: DrawerBodyProps) {
  const [tab, setTab] = useState<DrawerTab>('perfil');
  return (
    <>
      <div className={styles.tabsBar}>
        <Tabs
          items={TAB_ITEMS}
          value={TABS.find((t) => t.id === tab)?.label ?? TAB_ITEMS[0].label}
          onChange={(label) => {
            const found = TABS.find((t) => t.label === label);
            if (found) setTab(found.id);
          }}
          aria-label="Seções do perfil"
        />
      </div>

      <div className={styles.body}>
        {tab === 'perfil' ? (
          <div>
            <InformacoesPessoaisSection
              value={{
                email: c.email,
                phone: d.phone,
                location: d.location,
                howFound: d.howFound,
                salaryExpectation: d.salaryExpectation,
                resumeFileName: d.resumeFileName,
                about: d.about,
              }}
              onChange={(next) => {
                if (next.email !== c.email) onUpdateCandidate(c.id, { email: next.email });
                onUpdateDetail(c.id, {
                  phone: next.phone,
                  location: next.location,
                  howFound: next.howFound,
                  salaryExpectation: next.salaryExpectation,
                  resumeFileName: next.resumeFileName,
                  about: next.about,
                });
              }}
            />
            <div className={styles.sectionDivider} />
            <ExperienciaSection
              value={d.experiences}
              onChange={(next) => onUpdateDetail(c.id, { experiences: next })}
            />
            <div className={styles.sectionDivider} />
            <EducacaoSection
              value={d.education}
              onChange={(next) => onUpdateDetail(c.id, { education: next })}
            />
            <div className={styles.sectionDivider} />
            <CertificacoesSection
              value={d.certifications}
              onChange={(next) => onUpdateDetail(c.id, { certifications: next })}
            />
            <div className={styles.sectionDivider} />
            <HabilidadesSection
              value={d.skills}
              onChange={(next) => onUpdateDetail(c.id, { skills: next })}
            />
            <div className={styles.sectionDivider} />
            <IdiomasSection
              value={d.languages}
              onChange={(next) => onUpdateDetail(c.id, { languages: next })}
            />
            <div className={styles.sectionDivider} />
            <RedesSociaisSection
              value={d.socials}
              onChange={(next) => onUpdateDetail(c.id, { socials: next })}
            />
          </div>
        ) : tab === 'historico' ? (
          <HistoricoTab candidate={c} />
        ) : tab === 'anotacoes' ? (
          <AnotacoesTab candidate={c} />
        ) : tab === 'arquivos' ? (
          <ArquivosTab candidate={c} />
        ) : (
          <div className={styles.tabPlaceholder}>Em breve.</div>
        )}
      </div>
    </>
  );
}

export function CandidateDrawer(props: CandidateDrawerProps) {
  const { candidate, detail, jobTitle } = props;

  const [openMenu, setOpenMenu] = useState<'stage' | 'dots' | null>(null);
  const [menuPos, setMenuPos] = useState<{ top: number; left: number } | null>(null);
  /* O drawer é dono do próprio fechamento · ao fechar marca `closing` (dispara o
     keyframe slide-out) e só chama `onClose` no animationend · o `candidate`
     continua vivo durante a animação, sem snapshot nem rAF. */
  const [closing, setClosing] = useState(false);

  const menuAnchorRef = useRef<HTMLElement | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  /* Esc fecha o drawer (quando nenhum menu está aberto · o menu trata o próprio Esc). */
  useEffect(() => {
    if (!candidate) return;
    function onKey(e: KeyboardEvent) {
      if (e.key !== 'Escape' || openMenu !== null) return;
      /* Cede o Esc pra qualquer modal aberto por cima (ex: anotação) · só fecha
         o drawer se ele é a camada de topo (nenhum outro dialog presente). */
      const modalAbove = [...document.querySelectorAll('[role="dialog"]')].some(
        (d) => !(d.getAttribute('aria-label') || '').startsWith('Perfil de'),
      );
      if (modalAbove) return;
      setClosing(true);
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [candidate, openMenu]);

  /* Reposiciona o menu ancorado (etapa/3-pontos). */
  useEffect(() => {
    if (!openMenu) return;
    function update() {
      const node = menuAnchorRef.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      setMenuPos({ top: rect.bottom + 4, left: Math.max(8, rect.right - MENU_WIDTH) });
    }
    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
    };
  }, [openMenu]);

  const closeMenu = () => {
    setOpenMenu(null);
    setMenuPos(null);
  };
  useDismissable(menuRef, menuAnchorRef, openMenu !== null, closeMenu);

  const startClose = () => setClosing(true);

  function handlePanelAnimationEnd(e: React.AnimationEvent<HTMLElement>) {
    /* Só o slide-out (closing) finaliza o ciclo · o slide-in cai aqui também e é ignorado. */
    if (e.target !== e.currentTarget || !closing) return;
    setClosing(false);
    props.onClose();
  }

  function toggleMenu(which: 'stage' | 'dots', e: ReactMouseEvent<HTMLButtonElement>) {
    e.stopPropagation();
    if (openMenu === which) {
      closeMenu();
      return;
    }
    menuAnchorRef.current = e.currentTarget;
    setOpenMenu(which);
  }

  if (!candidate || !detail || typeof document === 'undefined') return null;

  /* Durante o slide-out o `candidate`/`detail` continuam vivos (o consumidor só
     limpa no animationend) · sem snapshot. */
  const c = candidate;
  const d = detail;
  const title = jobTitle;

  const colId = candidateColumnId(c);
  const stageLabel =
    c.outcome === 'desqualificado' ? 'Desqualificado' : getColumnLabel(colId ?? c.stageId);
  const currentIdx = TRACKING_STAGES.findIndex((s) => s.id === c.stageId);
  const forwardStages =
    !c.outcome && currentIdx >= 0
      ? [
          ...TRACKING_STAGES.slice(currentIdx + 1).map((s) => ({ id: s.id, label: s.label })),
          { id: APROVADOS_COLUMN_ID, label: 'Aprovados' },
        ]
      : [];

  const typeLabel = d.type === 'externo' ? 'Externo' : 'Interno';

  return (
    <>
      {createPortal(
        <div className={styles.overlay}>
          <aside
            className={styles.panel}
            data-closing={closing || undefined}
            role="dialog"
            aria-modal="true"
            aria-label={`Perfil de ${c.name}`}
            onClick={(e) => e.stopPropagation()}
            onAnimationEnd={handlePanelAnimationEnd}
          >
            <header className={styles.header}>
              <div className={styles.banner} aria-hidden="true" />
              <div className={styles.topControls}>
                <button
                  type="button"
                  className={styles.iconBtn}
                  onClick={props.onPrev}
                  disabled={!props.hasPrev}
                  aria-label="Candidato anterior"
                >
                  <Icon name="chevron-up" size={20} />
                </button>
                <button
                  type="button"
                  className={styles.iconBtn}
                  onClick={props.onNext}
                  disabled={!props.hasNext}
                  aria-label="Próximo candidato"
                >
                  <Icon name="chevron-down" size={20} />
                </button>
                <button type="button" className={styles.iconBtn} onClick={startClose} aria-label="Fechar">
                  <Icon name="x-close" size={20} />
                </button>
              </div>
              <div className={styles.headerBody}>
                <Avatar
                  size="xl"
                  ring
                  src={c.avatarUrl}
                  initials={initialsOf(c.name)}
                  color={c.avatarColor}
                  alt={c.name}
                />
                <div className={styles.headerRow}>
                  <div className={styles.identity}>
                    <div className={styles.nameRow}>
                      <span className={styles.name}>{c.name}</span>
                      {c.favorite && (
                        <span className={styles.starOn} aria-hidden="true">
                          <FavoriteStar size={16} />
                        </span>
                      )}
                      <Tag color={d.type === 'externo' ? 'orange' : 'purple'}>{typeLabel}</Tag>
                    </div>
                    <span className={styles.role}>{title}</span>
                  </div>
                  <div className={styles.headerActions}>
                    <Button
                      variant="primary"
                      size="sm"
                      iconTrailing={<Icon name="chevron-right" size={16} />}
                      onClick={(e) => toggleMenu('stage', e)}
                      aria-haspopup="menu"
                      aria-expanded={openMenu === 'stage'}
                    >
                      {stageLabel}
                    </Button>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      onClick={(e) => toggleMenu('dots', e)}
                      aria-haspopup="menu"
                      aria-expanded={openMenu === 'dots'}
                      aria-label="Mais ações"
                    >
                      <Icon name="dots-vertical" size={20} />
                    </button>
                  </div>
                </div>
              </div>
            </header>

            <div className={styles.subBadges}>
              {c.referral && d.referredBy && (
                <Tag color="brand" action="xClose" onClose={() => props.onRemoveReferral(c.id)}>
                  {`Indicado por ${d.referredBy}`}
                </Tag>
              )}
              <Tag color={compatibilityColor(c.compatibility)}>
                {`Compatibilidade: ${c.compatibility}%`}
              </Tag>
              {d.salaryExpectation != null && (
                <Badge type="badge-modern" color="gray">{`Salário: ${formatBRL(d.salaryExpectation)}`}</Badge>
              )}
            </div>

            <div className={styles.headerDivider} />

            <DrawerBody
              key={c.id}
              candidate={c}
              detail={d}
              onUpdateDetail={props.onUpdateDetail}
              onUpdateCandidate={props.onUpdateCandidate}
            />
          </aside>
        </div>,
        document.body,
      )}

      {openMenu &&
        menuPos &&
        createPortal(
          <div ref={menuRef} className={styles.menu} style={{ top: menuPos.top, left: menuPos.left }} role="menu">
            {openMenu === 'stage' ? (
              forwardStages.length > 0 ? (
                forwardStages.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className={styles.menuItem}
                    role="menuitem"
                    onClick={() => {
                      props.onMoveToStage(c.id, s.id);
                      closeMenu();
                    }}
                  >
                    <span className={styles.menuItemIcon} aria-hidden="true">
                      <Icon name="flip-forward" size={18} />
                    </span>
                    {s.label}
                  </button>
                ))
              ) : (
                <span className={styles.menuHint}>Não há próximas etapas.</span>
              )
            ) : (
              <>
                <button
                  type="button"
                  className={styles.menuItem}
                  role="menuitem"
                  onClick={() => {
                    props.onToggleFavorite(c.id);
                    closeMenu();
                  }}
                >
                  <span className={styles.menuItemIcon} aria-hidden="true">
                    <Icon name="star-01" size={18} />
                  </span>
                  {c.favorite ? 'Desfavoritar' : 'Favoritar'}
                </button>
                {c.referral ? (
                  <button
                    type="button"
                    className={styles.menuItem}
                    role="menuitem"
                    onClick={() => {
                      props.onRemoveReferral(c.id);
                      closeMenu();
                    }}
                  >
                    <span className={styles.menuItemIcon} aria-hidden="true">
                      <Icon name="user-x-01" size={18} />
                    </span>
                    Remover indicação
                  </button>
                ) : (
                  <button
                    type="button"
                    className={styles.menuItem}
                    role="menuitem"
                    onClick={() => {
                      props.onAddReferral(c.id);
                      closeMenu();
                    }}
                  >
                    <span className={styles.menuItemIcon} aria-hidden="true">
                      <Icon name="user-plus-01" size={18} />
                    </span>
                    Adicionar indicação
                  </button>
                )}
                {c.outcome !== 'desqualificado' && (
                  <>
                    <div className={styles.menuDivider} role="separator" />
                    <button
                      type="button"
                      className={styles.menuItem}
                      data-destructive="true"
                      role="menuitem"
                      onClick={() => {
                        props.onDisqualify(c.id);
                        closeMenu();
                      }}
                    >
                      <span className={styles.menuItemIcon} aria-hidden="true">
                        <Icon name="x-circle" size={18} />
                      </span>
                      Desqualificar
                    </button>
                  </>
                )}
              </>
            )}
          </div>,
          document.body,
        )}
    </>
  );
}
