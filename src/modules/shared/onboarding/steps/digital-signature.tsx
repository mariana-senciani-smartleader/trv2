import { useState, useCallback, useEffect, useMemo } from 'react';
import { Eraser, FileText, ShieldCheck, RefreshCw, Check, PenTool } from 'lucide-react';
import { StepFrame } from '../player/StepFrame';
import { useSignaturePad } from '../hooks/useSignaturePad';
import type { ItemConfig, OnboardingStepProps } from '../types';
import type { AuthMethod, SignatureItemConfig } from '../signature/config';
import {
  isValidCpf,
  maskCpf,
  formatCpf,
  generateOtp,
  generateEnvelopeHashMock,
} from '../signature/auth';
import styles from './digital-signature.module.css';

/* Registro probatório persistido em progress.data[stepId] · espelha um
   subconjunto de runtime.ts (Envelope/Signatario) pra sobreviver à troca
   pra backend real (Fase 4). */
interface SignatureValue {
  signedAt: string;
  cpfMasked: string;
  authMethod: AuthMethod;
  documentLabels: string[];
  gestureDataUrl: string;
  envelopeHashMock: string;
}

type Stage = 'read' | 'identify' | 'otp' | 'sign' | 'done';

const DEFAULT_CLAUSE =
  'Declaro que li e concordo com o conteúdo do documento. Esta assinatura eletrônica tem validade jurídica nos termos do art. 10, §2° da MP 2.200-2/2001.';

const AUTH_METHOD_LABELS: Record<AuthMethod, string> = {
  email: 'e-mail',
  sms: 'SMS',
  cpf: 'CPF',
};

const STAGE_ORDER: Stage[] = ['read', 'identify', 'otp', 'sign'];
const STAGE_LABELS = ['Ler', 'Identificar', 'Autenticar', 'Assinar'];

function isSignatureConfig(config: ItemConfig | undefined): config is SignatureItemConfig {
  return Boolean(config && config.kind === 'digital-signature');
}

/* Método de auth do ato · usa o 1º método do signatário "própria" (o
   colaborador assinando por si). Fallback e-mail. */
function resolveAuthMethod(config: SignatureItemConfig | undefined): AuthMethod {
  const self = config?.signers.find((s) => s.role === 'propria') ?? config?.signers[0];
  return self?.authMethods[0] ?? 'email';
}

export default function DigitalSignatureStep(props: OnboardingStepProps<SignatureValue>) {
  const config = isSignatureConfig(props.itemConfig) ? props.itemConfig : undefined;
  const clause = config?.legalClause ?? DEFAULT_CLAUSE;
  const authMethod = useMemo(() => resolveAuthMethod(config), [config]);
  const documentLabels = useMemo(
    () =>
      config?.documents.length
        ? config.documents.map((d) => d.label)
        : ['Contrato de trabalho'],
    [config],
  );

  const { canvasRef, isEmpty, clear, toDataURL } = useSignaturePad();

  const alreadySigned = props.value ?? null;
  const [stage, setStage] = useState<Stage>(alreadySigned ? 'done' : 'read');

  /* Estado do fluxo. */
  const [accepted, setAccepted] = useState(false);
  const [cpf, setCpf] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [sendCount, setSendCount] = useState(0);

  /* PDF de amostra · gerado lazy (import dinâmico) ao montar. setState em
     effect é a exceção justificada (geração assíncrona, não estado derivado
     · ver react-hooks.md). Revoga a blob URL ao desmontar. */
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [pdfError, setPdfError] = useState(false);

  useEffect(() => {
    let url: string | null = null;
    let cancelled = false;
    import('../signature/sampleContract')
      .then(({ generateSampleContractBlobUrl }) =>
        generateSampleContractBlobUrl(config),
      )
      .then((generated) => {
        if (cancelled) {
          URL.revokeObjectURL(generated);
          return;
        }
        url = generated;
        setPdfUrl(generated);
      })
      .catch(() => {
        if (!cancelled) setPdfError(true);
      });
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [config]);

  const cpfValid = isValidCpf(cpf);
  const cpfTouched = cpf.replace(/\D/g, '').length === 11;
  const otpMatches = otpInput.length === 6 && otpInput === generatedOtp;

  const sendOtp = useCallback(() => {
    setGeneratedOtp(generateOtp());
    setSendCount((c) => c + 1);
    setOtpInput('');
  }, []);

  const finish = useCallback(() => {
    const gestureDataUrl = toDataURL() ?? '';
    const record: SignatureValue = {
      signedAt: new Date().toISOString(),
      cpfMasked: maskCpf(cpf),
      authMethod,
      documentLabels,
      gestureDataUrl,
      envelopeHashMock: generateEnvelopeHashMock(),
    };
    props.onComplete(record);
  }, [toDataURL, cpf, authMethod, documentLabels, props]);

  /* Resolve label + disabled + ação do botão Continuar por estágio. */
  const continueProps = (() => {
    switch (stage) {
      case 'read':
        return {
          label: 'Li e quero continuar',
          disabled: !accepted,
          onContinue: () => setStage('identify'),
        };
      case 'identify':
        return {
          label: 'Validar e continuar',
          disabled: !cpfValid,
          onContinue: () => {
            sendOtp();
            setStage('otp');
          },
        };
      case 'otp':
        return {
          label: 'Confirmar código',
          disabled: !otpMatches,
          onContinue: () => setStage('sign'),
        };
      case 'sign':
        return {
          label: 'Assinar e concluir',
          disabled: isEmpty,
          onContinue: finish,
        };
      case 'done':
      default:
        return {
          label: 'Continuar',
          disabled: false,
          onContinue: () => props.onComplete(alreadySigned ?? undefined),
        };
    }
  })();

  const currentStageIdx = STAGE_ORDER.indexOf(stage);

  return (
    <StepFrame
      stepNumber={props.stepNumber ?? 7}
      totalSteps={props.totalSteps ?? 13}
      title={props.content.title}
      body={props.content.body}
      onContinue={continueProps.onContinue}
      continueDisabled={continueProps.disabled}
      continueLabel={continueProps.label}
      hint={
        stage === 'sign'
          ? 'A rubrica é cosmética · o valor probatório vem do CPF + código'
          : undefined
      }
    >
      {/* Stepper · esconde no estado já-assinado. */}
      {stage !== 'done' && (
        <ol className={styles.stepper} aria-label="Etapas da assinatura">
          {STAGE_ORDER.map((s, i) => (
            <li
              key={s}
              className={styles.stepperItem}
              data-state={
                i < currentStageIdx ? 'done' : i === currentStageIdx ? 'active' : 'todo'
              }
            >
              <span className={styles.stepperDot} aria-hidden="true">
                {i < currentStageIdx ? <Check size={11} strokeWidth={3} /> : i + 1}
              </span>
              <span className={styles.stepperLabel}>{STAGE_LABELS[i]}</span>
            </li>
          ))}
        </ol>
      )}

      {/* ── Etapa: ler o documento ─────────────────────── */}
      {stage === 'read' && (
        <div className={styles.readStage}>
          <div className={styles.docViewer}>
            {pdfUrl ? (
              <iframe
                className={styles.docFrame}
                src={pdfUrl}
                title="Documento de amostra"
              />
            ) : pdfError ? (
              <div className={styles.docFallback}>
                <FileText size={20} />
                Não foi possível gerar a pré-visualização. Você ainda pode
                seguir · o documento final chega no envio real.
              </div>
            ) : (
              <div className={styles.docFallback}>
                <FileText size={20} />
                Gerando pré-visualização do documento…
              </div>
            )}
          </div>

          <div className={styles.clausePanel}>
            <span className={styles.clauseLabel}>Cláusula de aceite</span>
            <p className={styles.clauseText}>{clause}</p>
          </div>

          <label className={styles.acceptRow}>
            <input
              type="checkbox"
              checked={accepted}
              onChange={(e) => setAccepted(e.target.checked)}
            />
            <span>Li os documentos e estou de acordo com a cláusula acima.</span>
          </label>
        </div>
      )}

      {/* ── Etapa: identificar (CPF) ───────────────────── */}
      {stage === 'identify' && (
        <div className={styles.formStage}>
          <label className={styles.fieldLabel} htmlFor="sig-cpf">
            Confirme seu CPF
          </label>
          <input
            id="sig-cpf"
            className={styles.textInput}
            inputMode="numeric"
            placeholder="000.000.000-00"
            value={formatCpf(cpf)}
            data-invalid={cpfTouched && !cpfValid}
            onChange={(e) => setCpf(e.target.value)}
          />
          {cpfTouched && !cpfValid && (
            <span className={styles.fieldError}>CPF inválido · confira os dígitos.</span>
          )}
          <p className={styles.assist}>
            Vamos enviar um código de verificação por {AUTH_METHOD_LABELS[authMethod]} pra
            confirmar que é você.
          </p>
        </div>
      )}

      {/* ── Etapa: autenticar (OTP) ────────────────────── */}
      {stage === 'otp' && (
        <div className={styles.formStage}>
          <div className={styles.otpBadge}>
            <ShieldCheck size={16} />
            Código enviado por {AUTH_METHOD_LABELS[authMethod]}
          </div>
          <label className={styles.fieldLabel} htmlFor="sig-otp">
            Código de verificação
          </label>
          <input
            id="sig-otp"
            className={`${styles.textInput} ${styles.otpInput}`}
            inputMode="numeric"
            maxLength={6}
            placeholder="000000"
            value={otpInput}
            onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
          />
          <div className={styles.otpFooter}>
            <button type="button" className={styles.linkBtn} onClick={sendOtp}>
              <RefreshCw size={13} strokeWidth={2.2} />
              Reenviar código
            </button>
            {sendCount > 1 && <span className={styles.assist}>Reenviado {sendCount}x</span>}
          </div>
          <p className={styles.demoCode}>
            Modo demonstração · o código é <strong>{generatedOtp}</strong>
          </p>
        </div>
      )}

      {/* ── Etapa: assinar (gesto) ─────────────────────── */}
      {stage === 'sign' && (
        <div className={styles.formStage}>
          <div className={styles.padWrap}>
            <canvas ref={canvasRef} className={styles.canvas} aria-label="Área de assinatura" />
            <div className={styles.baseline} aria-hidden="true" />
            <span className={styles.xMark} aria-hidden="true">
              ×
            </span>
            {isEmpty && <span className={styles.placeholder}>Assine aqui</span>}
          </div>
          <div className={styles.actions}>
            <button type="button" className={styles.btnGhost} onClick={clear}>
              <Eraser size={14} strokeWidth={2} />
              Limpar
            </button>
          </div>
          <p className={styles.disclaimer}>
            Assinatura eletrônica não-qualificada (MP 2.200-2/2001). A rubrica
            desenhada é cosmética · a prova vem do conjunto CPF + código + trilha
            de auditoria.
          </p>
        </div>
      )}

      {/* ── Estado: já assinado ────────────────────────── */}
      {stage === 'done' && alreadySigned && (
        <div className={styles.summary}>
          <div className={styles.summaryHead}>
            <span className={styles.summaryIcon} aria-hidden="true">
              <Check size={18} strokeWidth={2.6} />
            </span>
            <div>
              <strong className={styles.summaryTitle}>Documento assinado</strong>
              <span className={styles.summaryWhen}>
                {new Date(alreadySigned.signedAt).toLocaleString('pt-BR')}
              </span>
            </div>
          </div>
          <dl className={styles.summaryGrid}>
            <div>
              <dt>CPF</dt>
              <dd>{alreadySigned.cpfMasked}</dd>
            </div>
            <div>
              <dt>Autenticação</dt>
              <dd>OTP por {AUTH_METHOD_LABELS[alreadySigned.authMethod]}</dd>
            </div>
            <div className={styles.summaryFull}>
              <dt>Hash do envelope</dt>
              <dd className={styles.hash}>{alreadySigned.envelopeHashMock}</dd>
            </div>
          </dl>
          <button
            type="button"
            className={styles.linkBtn}
            onClick={() => {
              setAccepted(false);
              setCpf('');
              setOtpInput('');
              setGeneratedOtp('');
              clear();
              setStage('read');
            }}
          >
            <PenTool size={13} strokeWidth={2.2} />
            Assinar novamente
          </button>
        </div>
      )}
    </StepFrame>
  );
}
