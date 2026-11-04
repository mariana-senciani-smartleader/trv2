import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Award, BookOpen, FolderKanban, Globe, HeartHandshake } from 'lucide-react';
import { Button, EmptyState, Icon } from '@smartleader/ui';
import { useNavigate } from 'react-router';
import ProfileHero from './components/ProfileHero';
import SectionCard from './components/SectionCard';
import ProfileFieldGrid from './components/ProfileFieldGrid';
import EducationList from './components/EducationList';
import ExperienceList from './components/ExperienceList';
import AttachmentList from './components/AttachmentList';
import PrototypeControls from './components/completion/PrototypeControls';
import CompletionCard from './components/completion/CompletionCard';
import CompletionFloat from './components/completion/CompletionFloat';
import CompletionModal from './components/completion/CompletionModal';
import BackToTopButton from './components/BackToTopButton';
import { EMPLOYEE_PROFILE } from './data/mockProfile';
import type {
  CompletionItem,
  CompletionStateId,
  FloatLayoutId,
  SectionAlign,
} from './data/profileCompletion';
import { completionFor, goToSection } from './data/profileCompletion';
import styles from './ProfileView.module.css';

/** Aba que tem conteúdo no protótipo. */
const PROFILE_TAB = 'Perfil';
/* A demo abre direto em "Perfil". Começava em "Dashboard" pra a bolinha de
   pendência convidar o clique, mas a Dashboard está vazia no protótipo ·
   quem abre cai num `EmptyState` antes de ver qualquer coisa da task. */
const INITIAL_TAB = PROFILE_TAB;

const CONFETTI_MS = 2600;
/** Duração da animação de saída do float · casa com `.leaving` no CSS. */
const FLOAT_EXIT_MS = 260;
/** Dois ciclos de 0.8s no pulso da seção de destino. */
const PULSE_MS = 1700;

/** Botão de editar seção · ícone só, no canto direito do card. */
function EditAction({ label }: { label: string }) {
  return (
    <button type="button" className={styles.iconAction} aria-label={`Editar ${label}`}>
      <Icon name="edit-02" variant="single" size={16} strokeWidth={1.75} />
    </button>
  );
}

/** Botão "+ Adicionar" · usado nos cards que aceitam novos itens. */
function AddAction({ label }: { label: string }) {
  return (
    <Button
      variant="secondary"
      size="sm"
      iconLeading={<Icon name="plus" variant="single" size={14} strokeWidth={2} />}
      aria-label={`Adicionar em ${label}`}
    >
      Adicionar
    </Button>
  );
}

/**
 * Perfil do colaborador em tela cheia · réplica da tela legada sobre o
 * `@smartleader/ui`, com o informe de completude da task 86agmc1xx (rev 2).
 *
 * Ordem da tela: capa → header do perfil → abas → informe → blocos.
 *
 * O informe nunca fecha: no topo é card, ao rolar vira float, e o float pode
 * ser guardado numa bolinha. Estados simulados pelo seletor na capa.
 */
export function ProfileView() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<string>(INITIAL_TAB);
  const [completionState, setCompletionState] = useState<CompletionStateId>('partial');
  const [floatLayout, setFloatLayout] = useState<FloatLayoutId>('side');
  const [floating, setFloating] = useState(false);
  /* O float não some num frame: `floating` cai na hora (o card volta pro
     lugar) e `floatLeaving` segura o nó montado enquanto ele desliza pra
     fora. Espelho em ref porque quem decide é o callback do observer, que
     não enxerga o estado do render. */
  const [floatLeaving, setFloatLeaving] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [pulsingId, setPulsingId] = useState<string | null>(null);

  const floatingRef = useRef(false);
  const confettiTimer = useRef<number | undefined>(undefined);
  const leaveTimer = useRef<number | undefined>(undefined);
  const pulseTimer = useRef<number | undefined>(undefined);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const profile = EMPLOYEE_PROFILE;
  const completion = useMemo(() => completionFor(completionState), [completionState]);
  const showIndicator = !completion.isComplete;
  /* O informe fala dos blocos da aba Perfil · não faz sentido nas outras. */
  const onProfileTab = activeTab === PROFILE_TAB;

  /* Gatilho da transição card ↔ float: o critério é "o card saiu do viewport",
     que é exatamente o que o `IntersectionObserver` responde. Sentinela de
     altura zero na posição do card, com `rootMargin` negativo no topo pra
     folga · troca uma vez ao cruzar, sem piscar no limite e sem depender de
     evento de scroll (o container que rola pode não ser a janela). */
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const next = !entry.isIntersecting;
        if (next === floatingRef.current) return;
        floatingRef.current = next;
        window.clearTimeout(leaveTimer.current);

        if (next) {
          setFloatLeaving(false);
          setFloating(true);
          return;
        }

        setFloating(false);
        setFloatLeaving(true);
        leaveTimer.current = window.setTimeout(() => setFloatLeaving(false), FLOAT_EXIT_MS);
      },
      { rootMargin: '-96px 0px 0px 0px', threshold: 0 },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  useEffect(
    () => () => {
      window.clearTimeout(confettiTimer.current);
      window.clearTimeout(pulseTimer.current);
      window.clearTimeout(leaveTimer.current);
    },
    [],
  );

  /* A comemoração dispara na transição pra 100%, não a cada render em 100% ·
     por isso mora no handler do seletor e não num effect. */
  const handleStateChange = useCallback((next: CompletionStateId) => {
    setCompletionState((prev) => {
      if (next === 'complete' && prev !== 'complete') {
        setCelebrating(true);
        setModalOpen(true);
        window.clearTimeout(confettiTimer.current);
        confettiTimer.current = window.setTimeout(() => setCelebrating(false), CONFETTI_MS);
      }
      if (next !== 'complete') {
        setCelebrating(false);
        setModalOpen(false);
      }
      return next;
    });
  }, []);

  const handleBackToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    document.getElementById('profile-top')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  /** Rola até o bloco e pulsa o contorno dele. */
  const handleGoToItem = useCallback((item: CompletionItem, align: SectionAlign = 'auto') => {
    setActiveTab(PROFILE_TAB);
    goToSection(item.sectionId, align);
    setPulsingId(item.sectionId);
    window.clearTimeout(pulseTimer.current);
    pulseTimer.current = window.setTimeout(() => setPulsingId(null), PULSE_MS);
  }, []);

  return (
    <div className={styles.page}>
      <div id="profile-top" />

      {floating && <BackToTopButton onClick={handleBackToTop} />}

      <ProfileHero
        profile={profile}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        isComplete={completion.isComplete}
        pendingCount={completion.pending.length}
        celebrating={celebrating}
        photoPulsing={pulsingId === 'profile-photo'}
        onClose={() => navigate('/home')}
        controls={
          <PrototypeControls
            floatLayout={floatLayout}
            onFloatLayoutChange={setFloatLayout}
            state={completionState}
            onStateChange={handleStateChange}
          />
        }
      />

      <div className={styles.body}>
        {/* Informe · card no topo, float ao rolar. Nunca fecha, só troca de forma.
            A sentinela fica sempre no DOM, senão o observer perde o alvo quando
            o card vira float e a volta pro topo nunca dispara. */}
        <div ref={sentinelRef} aria-hidden="true" />

        {showIndicator && onProfileTab && !floating && (
          <div className={styles.completionSlot}>
            <CompletionCard completion={completion} onGoToNext={handleGoToItem} />
          </div>
        )}

        {showIndicator && onProfileTab && (floating || floatLeaving) && (
          /* `key` por variante · dock, aberto/fechado e posição são estado
             interno com padrão diferente em cada forma. Sem remontar, o toast
             herdava o dock lateral e o fechado do quadradinho. */
          <CompletionFloat
            key={floatLayout}
            completion={completion}
            layout={floatLayout}
            leaving={floatLeaving}
            onGoToItem={handleGoToItem}
          />
        )}

        {onProfileTab ? (
          <div className={styles.grid}>
            <SectionCard
              id="profile-about"
              title="Sobre mim"
              pulsing={pulsingId === 'profile-about'}
              actions={<EditAction label="Sobre mim" />}
            >
              <p className={styles.about}>{profile.about}</p>
            </SectionCard>

            <SectionCard
              id="profile-registration"
              title="Informações de Cadastro"
              pulsing={pulsingId === 'profile-registration'}
              actions={<EditAction label="Informações de Cadastro" />}
            >
              <ProfileFieldGrid fields={profile.registrationFields} />
            </SectionCard>

            <div className={styles.fullWidth}>
              <SectionCard
                id="profile-custom-fields"
                title="Campos Personalizados"
                  pulsing={pulsingId === 'profile-custom-fields'}
                collapsible
                actions={<EditAction label="Campos Personalizados" />}
              >
                <ProfileFieldGrid fields={profile.customFields} />
              </SectionCard>
            </div>

            <SectionCard
              id="profile-education"
              title="Formação"
              pulsing={pulsingId === 'profile-education'}
              actions={<AddAction label="Formação" />}
            >
              <EducationList items={profile.education} />
            </SectionCard>

            <SectionCard
              id="profile-experience"
              title="Experiências"
              pulsing={pulsingId === 'profile-experience'}
              actions={<AddAction label="Experiências" />}
            >
              <ExperienceList items={profile.experience} />
            </SectionCard>

            <SectionCard
              id="profile-certifications"
              title="Certificações"
              pulsing={pulsingId === 'profile-certifications'}
            >
              <EmptyState
                icon={<Award />}
                title="Que tal adicionar alguma informação aqui?"
                subtitle="Certificados e credenciais ficam visíveis para a liderança."
                action={{ label: 'Adicionar', onClick: () => undefined }}
              />
            </SectionCard>

            <SectionCard
              id="profile-languages"
              title="Idiomas"
              pulsing={pulsingId === 'profile-languages'}
            >
              <EmptyState
                icon={<Globe />}
                title="Que tal adicionar alguma informação aqui?"
                subtitle="Idiomas ajudam o RH a mapear você para novas oportunidades."
                action={{ label: 'Adicionar', onClick: () => undefined }}
              />
            </SectionCard>

            <SectionCard
              id="profile-projects"
              title="Projetos"
              tag="optional"
              pulsing={pulsingId === 'profile-projects'}
            >
              <EmptyState
                icon={<FolderKanban />}
                title="Que tal adicionar alguma informação aqui?"
                subtitle="Registre os projetos que você tocou dentro e fora da empresa."
                action={{ label: 'Adicionar', onClick: () => undefined }}
              />
            </SectionCard>

            <SectionCard
              id="profile-volunteering"
              title="Trabalhos Voluntários"
              tag="optional"
              pulsing={pulsingId === 'profile-volunteering'}
            >
              <EmptyState
                icon={<HeartHandshake />}
                title="Que tal adicionar alguma informação aqui?"
                subtitle="Conte sobre causas e iniciativas das quais você participa."
                action={{ label: 'Adicionar', onClick: () => undefined }}
              />
            </SectionCard>

            <SectionCard
              id="profile-articles"
              title="Artigos Publicados"
              tag="optional"
              pulsing={pulsingId === 'profile-articles'}
            >
              <EmptyState
                icon={<BookOpen />}
                title="Que tal adicionar alguma informação aqui?"
                subtitle="Publicações, artigos e materiais que levam a sua assinatura."
                action={{ label: 'Adicionar', onClick: () => undefined }}
              />
            </SectionCard>

            <SectionCard
              id="profile-attachments"
              title="Anexos"
              tag="optional"
              pulsing={pulsingId === 'profile-attachments'}
              actions={<AddAction label="Anexos" />}
            >
              <AttachmentList items={profile.attachments} />
            </SectionCard>
          </div>
        ) : (
          <div className={styles.placeholder}>
            <EmptyState
              icon={<FolderKanban />}
              title={`${activeTab} ainda não está no protótipo`}
              subtitle="Esta réplica cobre a aba Perfil. As demais entram nas próximas rodadas."
            />
          </div>
        )}
      </div>

      <CompletionModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        firstName={profile.name.split(' ')[0]}
        avatarUrl={profile.avatarUrl}
      />
    </div>
  );
}

export default ProfileView;
