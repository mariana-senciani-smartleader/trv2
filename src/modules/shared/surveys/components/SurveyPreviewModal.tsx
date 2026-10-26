import { useState } from 'react';
import { Button, EmptyState, Icon, Modal, Toggle } from '@smartleader/ui';
import { canSubmitAnswers, missingRequiredComments } from '../rules';
import type { RespondentView, AnswerDraft, SurveyDraft } from '../types';
import { SurveyCompletion } from './respondent/SurveyCompletion';
import { SurveyPlayer } from './respondent/SurveyPlayer';
import { AnonymityNote, SurveyRespondentForm } from './respondent/SurveyRespondentForm';
import styles from './SurveyPreviewModal.module.css';

/** 960px = largura do modal de resposta no Smartleader atual (`ResearchModal`). */
const RESPONDENT_MODAL_WIDTH = 960;

interface RespondentSessionProps {
  draft: SurveyDraft;
  view: RespondentView;
  stage: HTMLElement;
  onExit: () => void;
  onSubmit: () => void;
}

/**
 * O modal que o colaborador vê, desenhado DENTRO do palco da prévia (`container`
 * do `Modal`), com o mesmo título, perguntas, anonimato e botões. Fechar (X,
 * Cancelar, Esc ou clique fora) sai da prévia, como o colaborador saindo da pesquisa.
 * As respostas vivem só aqui · a `key` do pai zera tudo no Reiniciar.
 *
 * Mesmas regras do legado: Enviar libera com uma opção escolhida em cada pergunta,
 * e o comentário obrigatório só é cobrado no clique, com a mensagem no campo.
 */
function RespondentSession({ draft, view, stage, onExit, onSubmit }: RespondentSessionProps) {
  const [answers, setAnswers] = useState<Record<string, AnswerDraft>>({});
  const [commentErrors, setCommentErrors] = useState<string[]>([]);
  const [sendAnonymously, setSendAnonymously] = useState(false);
  const canSubmit = canSubmitAnswers(view.questions, answers);

  const changeAnswer = (questionId: string, answer: AnswerDraft) => {
    setAnswers((current) => ({ ...current, [questionId]: answer }));
    /* Escrever no comentário tira o erro dele, sem esperar o próximo Enviar. */
    setCommentErrors((current) => current.filter((id) => id !== questionId));
  };
  const submit = () => {
    const missing = missingRequiredComments(view.questions, answers);
    if (missing.length > 0) {
      setCommentErrors(missing);
      return;
    }
    onSubmit();
  };

  return (
    <Modal
      open
      container={stage}
      onClose={onExit}
      title={draft.name}
      maxWidth={RESPONDENT_MODAL_WIDTH}
      divider={false}
      /* Com o selo de anônima ele vai à esquerda e os botões à direita; sem selo,
         tudo à direita (a chave "Enviar Anonimamente" fica colada nos botões). */
      actionsType={view.anonymity === 'anonymous' ? 'horizontalRightCheckbox' : 'horizontalRight'}
      footerCheckbox={view.anonymity === 'anonymous' ? <AnonymityNote /> : undefined}
      actions={
        <div className={styles.respondentActions}>
          {view.anonymity === 'optional' && (
            <div className={styles.anonymousToggle}>
              <Toggle
                size="sm"
                label="Enviar Anonimamente"
                checked={sendAnonymously}
                onChange={setSendAnonymously}
              />
            </div>
          )}
          <div className={styles.respondentButtons}>
            <Button variant="secondary" onClick={onExit}>
              Cancelar
            </Button>
            <Button variant="primary" disabled={!canSubmit} onClick={submit}>
              Enviar
            </Button>
          </div>
        </div>
      }
    >
      <SurveyRespondentForm
        questions={view.questions}
        answers={answers}
        commentErrors={commentErrors}
        onAnswerChange={changeAnswer}
      />
    </Modal>
  );
}

type PreviewPhase = 'answering' | 'submitted';

interface SurveyPreviewModalProps {
  open: boolean;
  draft: SurveyDraft;
  onClose: () => void;
}

/**
 * Pré-visualização da pesquisa como o colaborador vai ver (card 86ajbnkmd) ·
 * tela cheia sobre o construtor, pra mostrar o estado atual dele sem salvar. O
 * palco no corpo recebe o modal de resposta do colaborador; nada do que é
 * respondido sai deste componente.
 */
export function SurveyPreviewModal({ open, draft, onClose }: SurveyPreviewModalProps) {
  /* Elemento do palco · o modal do colaborador só monta depois que ele existe. */
  const [stage, setStage] = useState<HTMLDivElement | null>(null);
  const [phase, setPhase] = useState<PreviewPhase>('answering');
  /* Trocar a key remonta a resposta simulada do zero (Reiniciar). */
  const [run, setRun] = useState(0);
  const view = draft.respondentView;

  const restart = () => {
    setPhase('answering');
    setRun((current) => current + 1);
  };
  const exit = () => {
    restart();
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={exit}
      size="full"
      title="Pré-visualização · as respostas não são registradas"
      subtitle={`Como o colaborador vê: ${draft.name}`}
      actionsType="horizontalRight"
      actions={
        <>
          <Button variant="secondary" iconLeading={<Icon name="refresh-cw-01" size={20} />} onClick={restart}>
            Reiniciar
          </Button>
          <Button variant="primary" onClick={exit}>
            Sair da pré-visualização
          </Button>
        </>
      }
    >
      <div ref={setStage} className={styles.stage} data-presentation={view?.presentation}>
        {!view && (
          <EmptyState
            icon={<Icon name="eye" size={24} />}
            title="Visão do colaborador ainda não montada"
            subtitle="A tela de resposta deste tipo de pesquisa entra com o print da visão do colaborador."
          />
        )}
        {view?.presentation === 'player' && (
          <SurveyPlayer key={run} draft={draft} view={view} onExit={exit} closable={false} />
        )}
        {view?.presentation === 'modal' && phase === 'submitted' && (
          <SurveyCompletion
            title="Pesquisa respondida com sucesso"
            subtitle="É o aviso que o colaborador recebe ao enviar. Na pré-visualização, nada foi registrado."
            actionLabel="Responder de novo"
            onAction={restart}
          />
        )}
        {view?.presentation === 'modal' && phase === 'answering' && stage && (
          <RespondentSession
            key={run}
            draft={draft}
            view={view}
            stage={stage}
            onExit={exit}
            onSubmit={() => setPhase('submitted')}
          />
        )}
      </div>
    </Modal>
  );
}
