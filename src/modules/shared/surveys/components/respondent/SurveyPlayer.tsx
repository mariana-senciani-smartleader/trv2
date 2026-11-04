import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Badge, Button, Icon, ProgressBar, RadioGroup, Textarea, Toggle } from '@smartleader/ui';
import { EMPTY_ANSWER, isAnswerComplete, showsMinLengthCounter } from '../../rules';
import type { RespondentQuestion, RespondentView, AnswerDraft, SurveyDraft } from '../../types';
import { MinLengthCounter } from './MinLengthCounter';
import { ScaleOptions } from './ScaleOptions';
import { SurveyCompletion } from './SurveyCompletion';
import { AnonymityNote } from './SurveyRespondentForm';
import styles from './SurveyPlayer.module.css';

type Slide =
  | { kind: 'intro' }
  | { kind: 'question'; question: RespondentQuestion; number: number }
  | { kind: 'conclusion' };

function buildSlides(view: RespondentView): Slide[] {
  const intro: Slide[] = view.intro ? [{ kind: 'intro' }] : [];
  const questions = view.questions.map((question, index): Slide => ({ kind: 'question', question, number: index + 1 }));
  return [...intro, ...questions, { kind: 'conclusion' }];
}

/**
 * Troca de tela como no Smartleader atual (`ResearchSlide`, animate.css, `mode="out-in"`):
 * avançando, a tela sai subindo (`fadeOutUp`, cortada em 500ms) e a próxima entra de
 * baixo (`fadeInUp`, 1s); voltando, o inverso (`fadeOutDown` / `fadeInDown`). Aqui
 * cada etapa dura 200ms, a pedido do Victor (08/10/2026) · o 1,5s do legado ficava
 * lento. As durações moram aqui e vão inline pro CSS, pra não divergirem.
 */
const LEAVE_MS = 200;
const ENTER_MS = 200;

type MotionDirection = 'next' | 'prev';
type Motion = { direction: MotionDirection; stage: 'leave' | 'enter' };

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** "Questão 01 / 03", com dois dígitos como no Smartleader atual. */
function twoDigits(value: number): string {
  return String(value).padStart(2, '0');
}

interface SurveyPlayerProps {
  draft: SurveyDraft;
  view: RespondentView;
  /** Fechar (X ou "Fechar Pesquisa") · na prévia, sai dela. */
  onExit: () => void;
  /**
   * Mostra o X do cabeçalho, como no Smartleader atual. Default `true`. A prévia
   * desliga: ela já tem o X e o "Sair da pré-visualização" logo acima.
   */
  closable?: boolean;
}

/**
 * Resposta em tela inteira, uma questão por vez (`ResearchPlayer` do Smartleader
 * atual): sensibilização com "Começar", questões com Voltar/Próximo e contador,
 * rodapé com o anonimato e as setas de navegação, e a conclusão.
 *
 * Regras do legado: o Próximo só libera com a resposta completa e é ele que grava a
 * resposta; a seta pra baixo só avança por questão já gravada; a seta dupla pula pra
 * próxima questão sem resposta. Na prévia "gravar" é só marcar aqui dentro.
 */
export function SurveyPlayer({ draft, view, onExit, closable = true }: SurveyPlayerProps) {
  const slides = buildSlides(view);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, AnswerDraft>>({});
  const [saved, setSaved] = useState<string[]>([]);
  const [sendAnonymously, setSendAnonymously] = useState(false);
  /* `null` = parado. Durante a troca, cliques de navegação são ignorados. */
  const [motion, setMotion] = useState<Motion | null>(null);
  const timers = useRef<number[]>([]);

  /* Só limpa os timers da troca se o player sair de cena no meio dela. */
  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((timer) => window.clearTimeout(timer));
  }, []);

  const slide = slides[index];
  const lastIndex = slides.length - 1;
  const isSaved = (current: Slide) => current.kind === 'question' && saved.includes(current.question.id);

  /* Sai a tela atual (LEAVE_MS), troca, entra a nova (ENTER_MS). Sem animação no
     "reduzir movimento": troca na hora. */
  const goTo = (next: number) => {
    const target = Math.min(Math.max(next, 0), lastIndex);
    if (target === index || motion) return;
    if (prefersReducedMotion()) {
      setIndex(target);
      return;
    }
    const direction: MotionDirection = target > index ? 'next' : 'prev';
    setMotion({ direction, stage: 'leave' });
    timers.current.push(
      window.setTimeout(() => {
        setIndex(target);
        setMotion({ direction, stage: 'enter' });
        timers.current.push(window.setTimeout(() => setMotion(null), ENTER_MS));
      }, LEAVE_MS),
    );
  };

  /* Seta dupla · próxima questão ainda sem resposta; com todas respondidas, a conclusão. */
  const nextUnanswered = () => {
    const found = slides.findIndex((item, position) => position > index && item.kind === 'question' && !isSaved(item));
    goTo(found === -1 ? lastIndex : found);
  };

  const saveAndAdvance = (question: RespondentQuestion) => {
    setSaved((current) => (current.includes(question.id) ? current : [...current, question.id]));
    goTo(index + 1);
  };

  const changeAnswer = (questionId: string, answer: AnswerDraft) =>
    setAnswers((current) => ({ ...current, [questionId]: answer }));

  const total = view.questions.length;

  return (
    <div className={styles.player}>
      <header className={styles.header}>
        <span className={styles.logo}>
          <img className={styles.logoLight} src="/assets/logos/logo-lg-black.svg" alt="Smartleader" />
          <img className={styles.logoDark} src="/assets/logos/smartleader-logo.svg" alt="" aria-hidden="true" />
        </span>
        <div className={styles.headerEnd}>
          {slide.kind === 'question' && (
            <span className={styles.counter}>
              Questão {twoDigits(slide.number)} / {twoDigits(total)}
            </span>
          )}
          {closable && (
            <Button variant="tertiary" iconOnly aria-label="Fechar pesquisa" onClick={onExit}>
              <Icon name="x-close" size={20} />
            </Button>
          )}
        </div>
      </header>

      <main className={styles.content} data-animating={motion ? true : undefined}>
        {/* `key` pelo índice: a tela nova monta e já roda a entrada. */}
        <div
          key={index}
          className={styles.slide}
          data-motion={motion ? `${motion.stage}-${motion.direction}` : undefined}
          style={motion ? { animationDuration: `${motion.stage === 'leave' ? LEAVE_MS : ENTER_MS}ms` } : undefined}
        >
          {slide.kind === 'intro' && view.intro && (
            <section className={styles.column} aria-labelledby="player-intro-title">
              <h1 id="player-intro-title" className={styles.introTitle}>
                {draft.name}
              </h1>
              {view.intro.imageSrc && <img className={styles.introImage} src={view.intro.imageSrc} alt="" />}
              <div className={styles.introBody}>
                {view.intro.heading && <h2 className={styles.introHeading}>{view.intro.heading}</h2>}
                <p className={styles.introText}>{view.intro.text}</p>
              </div>
              <div>
                <Button variant="primary" onClick={() => goTo(index + 1)}>
                  Começar
                </Button>
              </div>
            </section>
          )}

          {slide.kind === 'question' && (
            <QuestionSlide
              key={slide.question.id}
              surveyName={draft.name}
              question={slide.question}
              answer={answers[slide.question.id] ?? EMPTY_ANSWER}
                minCharacters={view.minCharacters}
              onAnswerChange={(answer) => changeAnswer(slide.question.id, answer)}
              showBack={index > 0}
              onBack={() => goTo(index - 1)}
              onNext={() => saveAndAdvance(slide.question)}
              anonymousToggle={
                view.anonymity === 'optional' ? (
                  <Toggle size="sm" label="Enviar Anonimamente" checked={sendAnonymously} onChange={setSendAnonymously} />
                ) : null
              }
            />
          )}

          {slide.kind === 'conclusion' && (
            <div className={styles.conclusion}>
              <SurveyCompletion
                title="Obrigado por responder essa pesquisa"
                subtitle="Todas as suas respostas são mantidas em total sigilo, e isso ajudará sua empresa a entender onde pode melhorar e ser um lugar melhor para todos."
                actionLabel="Fechar Pesquisa"
                onAction={onExit}
              />
            </div>
          )}
        </div>
      </main>

      {slide.kind !== 'conclusion' && (
        <footer className={styles.footer}>
          {view.anonymity === 'anonymous' ? <AnonymityNote /> : <span />}
          {(slide.kind === 'question' || saved.length > 0) && (
            <div className={styles.navigation}>
              <Button
                variant="secondary"
                iconOnly
                aria-label="Questão anterior"
                disabled={index === 0}
                onClick={() => goTo(index - 1)}
              >
                <Icon name="chevron-up" size={20} />
              </Button>
              <Button
                variant="secondary"
                iconOnly
                aria-label="Próxima questão"
                disabled={!isSaved(slide)}
                onClick={() => goTo(index + 1)}
              >
                <Icon name="chevron-down" size={20} />
              </Button>
              {(isSaved(slide) || index === 0) && (
                <Button variant="secondary" iconOnly aria-label="Ir para a próxima sem resposta" onClick={nextUnanswered}>
                  <Icon name="chevron-down-double" size={20} />
                </Button>
              )}
            </div>
          )}
          {/* Barra de progresso colada embaixo (`a-progress` do legado): questões já
              respondidas sobre o total, só nas telas de questão. */}
          {slide.kind === 'question' && (
            <div className={styles.progress}>
              <ProgressBar value={saved.length} max={total} size="sm" />
            </div>
          )}
        </footer>
      )}
    </div>
  );
}

interface QuestionSlideProps {
  minCharacters: number;
  surveyName: string;
  question: RespondentQuestion;
  answer: AnswerDraft;
  onAnswerChange: (answer: AnswerDraft) => void;
  showBack: boolean;
  onBack: () => void;
  onNext: () => void;
  anonymousToggle: ReactNode;
}

function QuestionSlide({
  minCharacters,
  surveyName,
  question,
  answer,
  onAnswerChange,
  showBack,
  onBack,
  onNext,
  anonymousToggle,
}: QuestionSlideProps) {
  const titleId = `${question.id}-player-title`;
  return (
    <section className={styles.column} aria-labelledby={titleId}>
      <div>
        <Badge type="pill-color" color="brand" size="sm">
          {surveyName}
        </Badge>
      </div>
      <h2 id={titleId} className={styles.questionTitle}>
        {question.title}
      </h2>
      <div className={styles.questionBody}>
        {/* Alternativas (só texto): o RadioGroup do DS, um cartão por linha. Emoji e
            número: o seletor do Sentimentos (`ScaleOptions`), que o DS não tem. */}
        {question.kind === 'scale' && question.style === 'text' && (
          <RadioGroup
            name={question.id}
            ariaLabel={question.title}
            type="card"
            orientation="vertical"
            size="md"
            /* '' = controlado e sem nada escolhido · `undefined` deixaria o grupo
               guardar a escolha sozinho, fora da resposta da prévia. */
            value={answer.value === null ? '' : String(answer.value)}
            options={question.options.map((option) => ({ value: String(option.value), label: option.label }))}
            onChange={(value) => onAnswerChange({ ...answer, value: Number(value) })}
          />
        )}
        {question.kind === 'scale' && question.style !== 'text' && (
          <ScaleOptions
            labelledBy={titleId}
            style={question.style}
            options={question.options}
            value={answer.value}
            onChange={(value) => onAnswerChange({ ...answer, value })}
          />
        )}
        {/* Resposta aberta: o campo sem rótulo (a pergunta é o rótulo). Escala: o
            "Comente", quando a pergunta tem. */}
        {(question.kind === 'text' || question.comment) && (
          <PlayerTextField
            id={`${question.id}-player-text`}
            label={question.kind === 'scale' ? question.comment?.label : undefined}
            labelledBy={question.kind === 'text' ? titleId : undefined}
            required={question.kind === 'text' ? question.required : Boolean(question.comment?.required)}
            minCharacters={minCharacters}
            value={answer.comment}
            onChange={(comment) => onAnswerChange({ ...answer, comment })}
          />
        )}
        {anonymousToggle}
      </div>
      <div className={styles.questionNav}>
        <div>
          {showBack && (
            <Button
              variant="secondary"
              size="xl"
              className={styles.navButton}
              iconLeading={<Icon name="arrow-left" size={20} />}
              onClick={onBack}
            >
              Voltar
            </Button>
          )}
        </div>
        <Button
          variant="primary"
          size="xl"
          className={styles.navButton}
          iconTrailing={<Icon name="arrow-right" size={20} />}
          disabled={!isAnswerComplete(question, answer, minCharacters)}
          onClick={onNext}
        >
          Próximo
        </Button>
      </div>
    </section>
  );
}

interface PlayerTextFieldProps {
  id: string;
  /** Rótulo visível ("Comente"); sem ele, o campo é nomeado pela pergunta. */
  label?: string;
  labelledBy?: string;
  required: boolean;
  minCharacters: number;
  value: string;
  onChange: (value: string) => void;
}

/** Campo de texto da tela inteira (`SmlTextareaField` do legado), com o contador de mínimo. */
function PlayerTextField({ id, label, labelledBy, required, minCharacters, value, onChange }: PlayerTextFieldProps) {
  const counterId = `${id}-min-length`;
  const withCounter = showsMinLengthCounter(required, minCharacters);
  return (
    <div className={styles.textField}>
      <Textarea
        id={id}
        label={label}
        aria-labelledby={labelledBy}
        aria-describedby={withCounter ? counterId : undefined}
        aria-required={required || undefined}
        placeholder="Digite sua resposta..."
        value={value}
        onChange={(event) => onChange(event.target.value)}
        resizeHandle={false}
        rows={3}
      />
      {withCounter && <MinLengthCounter id={counterId} text={value} minCharacters={minCharacters} />}
    </div>
  );
}
