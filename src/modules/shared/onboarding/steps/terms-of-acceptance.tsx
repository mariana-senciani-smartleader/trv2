import { useState, useCallback, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Check, Maximize2, X } from 'lucide-react';
import { StepFrame } from '../player/StepFrame';
import type { OnboardingStepProps } from '../types';
import styles from './terms-of-acceptance.module.css';

type TermId = 'lgpd' | 'conduct' | 'anti-harassment';

interface TermsValue {
  accepted: Record<TermId, boolean>;
  acceptedAt: string | null;
}

const TERMS: { id: TermId; title: string; desc: string }[] = [
  {
    id: 'lgpd',
    title: 'LGPD · proteção de dados',
    desc: 'Concordo com o tratamento dos meus dados pessoais conforme a Política de Privacidade da Smartleader.',
  },
  {
    id: 'conduct',
    title: 'Código de conduta',
    desc: 'Li e concordo com as regras de convivência, ética e relacionamento da empresa.',
  },
  {
    id: 'anti-harassment',
    title: 'Política antiassédio (Lei 14.457/22)',
    desc: 'Estou ciente da política de prevenção e combate ao assédio moral e sexual.',
  },
];

export default function TermsOfAcceptanceStep(props: OnboardingStepProps<TermsValue>) {
  const [accepted, setAccepted] = useState<Record<TermId, boolean>>(
    props.value?.accepted ?? { lgpd: false, conduct: false, 'anti-harassment': false },
  );
  const [fullReadOpen, setFullReadOpen] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const toggle = useCallback(
    (id: TermId) => {
      const next = { ...accepted, [id]: !accepted[id] };
      setAccepted(next);
      props.onChange({ accepted: next, acceptedAt: null });
    },
    [accepted, props],
  );

  const allAccepted = TERMS.every((t) => accepted[t.id]);

  function handleContinue() {
    const value: TermsValue = { accepted, acceptedAt: new Date().toISOString() };
    props.onComplete(value);
  }

  /* Esc fecha o dialog · focus volta pro botão de abrir. */
  useEffect(() => {
    if (!fullReadOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setFullReadOpen(false);
      }
    }
    window.addEventListener('keydown', onKey, true);
    closeBtnRef.current?.focus();
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey, true);
      document.body.style.overflow = '';
    };
  }, [fullReadOpen]);

  return (
    <StepFrame
      stepNumber={8}
      totalSteps={13}
      title={props.content.title}
      body={props.content.body}
      onContinue={handleContinue}
      continueDisabled={!allAccepted}
      continueLabel={allAccepted ? 'Aceito · continuar' : 'Aceite os 3 termos'}
    >
      <div className={styles.termsBox}>
        <button
          type="button"
          className={styles.expandBtn}
          onClick={() => setFullReadOpen(true)}
          aria-label="Abrir termo completo em tela maior"
        >
          <Maximize2 size={14} strokeWidth={2.2} />
          Ler em tela maior
        </button>
        <h4>Resumo da Política de Privacidade · LGPD</h4>
        <p>
          A Smartleader coleta, armazena e usa seus dados pessoais (nome, CPF, foto, documentos)
          exclusivamente para fins de vínculo trabalhista e operação interna. Os dados são guardados
          com criptografia e acesso restrito ao RH e às pessoas com necessidade legítima. Você pode
          solicitar acesso, correção ou exclusão dos seus dados a qualquer momento.
        </p>
        <h4>Código de conduta · resumo</h4>
        <p>
          Respeito, honestidade e cuidado com colegas e clientes são inegociáveis. Não toleramos
          discriminação, assédio ou comportamento ofensivo. Conflitos de interesse devem ser
          comunicados imediatamente à liderança ou ao RH.
        </p>
        <h4>Política antiassédio · resumo</h4>
        <p>
          A Lei 14.457/22 obriga empresas a implementar canais e treinamentos contra assédio. Aqui,
          o canal interno (confidencial) está em rh@smartleader.com.br · qualquer denúncia é
          apurada sem retaliação à pessoa que reporta.
        </p>
      </div>

      {fullReadOpen && createPortal(
        <div
          className={styles.dialogBackdrop}
          role="dialog"
          aria-modal="true"
          aria-labelledby="terms-dialog-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setFullReadOpen(false);
          }}
        >
          <div className={styles.dialog}>
            <header className={styles.dialogHeader}>
              <h2 id="terms-dialog-title" className={styles.dialogTitle}>
                Termos completos
              </h2>
              <button
                ref={closeBtnRef}
                type="button"
                className={styles.dialogClose}
                onClick={() => setFullReadOpen(false)}
                aria-label="Fechar"
              >
                <X size={18} strokeWidth={2.2} />
              </button>
            </header>

            <div className={styles.dialogBody}>
              <section>
                <h3 className={styles.dialogSectionTitle}>Política de Privacidade · LGPD</h3>
                <p>
                  A Smartleader, inscrita no CNPJ XX.XXX.XXX/0001-XX, na qualidade de controladora,
                  coleta, armazena e trata seus dados pessoais em conformidade com a Lei Geral de
                  Proteção de Dados (Lei 13.709/18). Os dados coletados incluem · nome completo,
                  documentos pessoais (RG, CPF, CTPS digital), foto, dados bancários, endereço,
                  data de nascimento, formação acadêmica, histórico profissional e dados de saúde
                  ocupacional quando aplicáveis.
                </p>
                <p>
                  <strong>Finalidades · </strong>
                  vínculo trabalhista, folha de pagamento, benefícios, eSocial, gestão de
                  desempenho, comunicação interna e cumprimento de obrigações legais e regulatórias.
                </p>
                <p>
                  <strong>Base legal · </strong>
                  execução do contrato de trabalho, cumprimento de obrigação legal e legítimo
                  interesse, conforme art. 7º da LGPD.
                </p>
                <p>
                  <strong>Compartilhamento · </strong>
                  dados podem ser compartilhados com órgãos públicos (Receita Federal, INSS, MTE,
                  eSocial), instituições financeiras (folha de pagamento), prestadores de serviço
                  contratados sob acordo de confidencialidade e auditorias quando exigido por lei.
                </p>
                <p>
                  <strong>Retenção · </strong>
                  os dados são mantidos durante o vínculo trabalhista e por 5 anos após o término,
                  prazo mínimo previsto em legislação trabalhista, fiscal e previdenciária.
                </p>
                <p>
                  <strong>Seus direitos · </strong>
                  acesso, correção, anonimização, portabilidade, eliminação dos dados desnecessários,
                  revogação de consentimento e oposição. Para exercê-los, contate o DPO em
                  dpo@smartleader.com.br · resposta em até 15 dias úteis.
                </p>
                <p>
                  <strong>Segurança · </strong>
                  todos os dados são armazenados com criptografia em trânsito (TLS 1.3) e em
                  repouso (AES-256), com acesso restrito por princípio do menor privilégio e
                  logs de auditoria.
                </p>
              </section>

              <section>
                <h3 className={styles.dialogSectionTitle}>Código de Conduta</h3>
                <p>
                  Este código estabelece os princípios éticos e comportamentais esperados de todas
                  as pessoas que fazem parte da Smartleader, incluindo colaboradores, líderes,
                  estagiários, prestadores de serviço e qualquer pessoa que represente a empresa.
                </p>
                <p>
                  <strong>Respeito e dignidade · </strong>
                  tratar todas as pessoas com respeito, independente de cargo, gênero, raça,
                  orientação sexual, idade, religião, deficiência ou qualquer outra característica.
                  Não toleramos discriminação, assédio moral, assédio sexual, bullying ou qualquer
                  forma de violência verbal ou física.
                </p>
                <p>
                  <strong>Honestidade e integridade · </strong>
                  agir com honestidade nas relações internas e externas. Não há tolerância para
                  fraude, corrupção, suborno ou apropriação indevida de recursos da empresa, de
                  clientes ou de fornecedores. Conflitos de interesse devem ser declarados ao RH.
                </p>
                <p>
                  <strong>Confidencialidade · </strong>
                  proteger informações confidenciais da empresa, de clientes e de colegas. Não
                  compartilhar dados sensíveis fora do ambiente autorizado, mesmo após o
                  desligamento.
                </p>
                <p>
                  <strong>Uso responsável de recursos · </strong>
                  equipamentos, sistemas e tempo da empresa devem ser usados primariamente para
                  fins profissionais. Uso pessoal moderado é tolerado · mas sem comprometer
                  produtividade ou segurança.
                </p>
                <p>
                  <strong>Canal de denúncias · </strong>
                  qualquer violação deste código pode ser reportada anonimamente em
                  rh@smartleader.com.br ou pelo formulário interno · investigação imparcial e
                  garantia de não retaliação.
                </p>
              </section>

              <section>
                <h3 className={styles.dialogSectionTitle}>Política Antiassédio · Lei 14.457/22</h3>
                <p>
                  Em conformidade com a Lei 14.457/2022, que altera a CLT para tornar obrigatória
                  a adoção de medidas de prevenção e combate ao assédio sexual e à violência no
                  trabalho, a Smartleader implementa esta política e treinamentos periódicos.
                </p>
                <p>
                  <strong>O que é assédio · </strong>
                  qualquer conduta abusiva (verbal, gestual, escrita ou física) que ofenda a
                  dignidade ou integridade física e psíquica de uma pessoa, criando ambiente de
                  trabalho hostil, humilhante ou degradante. Assédio sexual inclui ainda condutas
                  com conotação sexual indesejada.
                </p>
                <p>
                  <strong>Comissão Interna de Prevenção · </strong>
                  responsável por receber denúncias, conduzir investigações e propor medidas
                  corretivas e educativas. Composta por representantes do RH, lideranças e
                  colaboradores eleitos.
                </p>
                <p>
                  <strong>Canal seguro · </strong>
                  denúncias podem ser feitas por escrito, anonimamente ou identificadas, pelo
                  e-mail confidencial@smartleader.com.br · acesso restrito ao Comitê. Casos
                  recebem prazo de investigação de até 30 dias, prorrogáveis por mais 15.
                </p>
                <p>
                  <strong>Não retaliação · </strong>
                  é expressamente proibida qualquer forma de retaliação contra a pessoa que
                  reporta de boa fé. Retaliação é falta grave, sujeita a demissão por justa causa
                  e responsabilização civil.
                </p>
                <p>
                  <strong>Medidas aplicáveis · </strong>
                  comprovada a violação, podem ser aplicadas advertência, suspensão, transferência,
                  demissão sem ou com justa causa, sem prejuízo das responsabilidades cíveis e
                  criminais cabíveis.
                </p>
              </section>
            </div>

            <footer className={styles.dialogFooter}>
              <button
                type="button"
                className={styles.dialogPrimary}
                onClick={() => setFullReadOpen(false)}
              >
                Fechar leitura
              </button>
            </footer>
          </div>
        </div>,
        document.body,
      )}

      <div className={styles.checks}>
        {TERMS.map((term) => {
          const isOn = accepted[term.id];
          return (
            <label
              key={term.id}
              className={`${styles.check} ${isOn ? styles.checkActive : ''}`}
            >
              <input
                type="checkbox"
                name={term.id}
                checked={isOn}
                onChange={() => toggle(term.id)}
                className={styles.checkInput}
              />
              <span className={`${styles.checkbox} ${isOn ? styles.checkboxActive : ''}`} aria-hidden="true">
                {isOn && <Check size={14} strokeWidth={3} />}
              </span>
              <span className={styles.checkLabel}>
                <span className={styles.checkTitle}>{term.title}</span>
                <span className={styles.checkDesc}>{term.desc}</span>
              </span>
            </label>
          );
        })}
      </div>
    </StepFrame>
  );
}
