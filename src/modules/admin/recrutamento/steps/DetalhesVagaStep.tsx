import { useCallback, useRef } from 'react';
import { DatePicker, Input, Select, SiaTextEditor, type SiaTextEditorHandle } from '@smartleader/ui';
import { SectionCard } from '../components/NovaVaga/SectionCard/SectionCard';
import { ToggleField } from '../components/NovaVaga/fields/ToggleField';
import { ModalidadePicker } from '../components/NovaVaga/fields/ModalidadePicker';
import { AnimatedReveal } from '../components/Aplicacao/AnimatedReveal';
import {
  AREA_OPTIONS,
  LEVEL_OPTIONS,
  SCHOOLING_OPTIONS,
  CONTRACT_TYPE_OPTIONS,
  PERIOD_OPTIONS,
  WORKING_HOURS_OPTIONS,
} from '../data/nova-vaga-options';
import { getLanguageOptionsWithFlags } from '../data/language-options-with-flags';
import { useToast } from '../../../../hooks/useToast';
import type {
  NovaVagaErrors,
  NovaVagaState,
} from '../hooks/useNovaVagaForm';
import styles from './DetalhesVagaStep.module.css';

export interface DetalhesVagaStepProps {
  state: NovaVagaState;
  errors: NovaVagaErrors;
  set: <K extends keyof NovaVagaState>(field: K, value: NovaVagaState[K]) => void;
  titleInputRef: React.RefObject<HTMLInputElement | null>;
  canGenerateDescription: boolean;
}

/* ISO date string (yyyy-mm-dd) ↔ Date · sml-ui DatePicker usa Date | null,
   NovaVagaState mantém ISO string. Conversão inline simples. */
function isoToDate(s: string): Date | null {
  if (!s) return null;
  const [y, m, d] = s.split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

function dateToISO(d: Date | null): string {
  if (!d) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function labelFor(
  options: readonly { value: string; label: string }[],
  value: string,
  fallback: string,
): string {
  return options.find((o) => o.value === value)?.label ?? fallback;
}

/* Geração mock client-side · monta uma descrição em HTML (headings, listas,
   divisor) a partir do estado do formulário pra alimentar o SiaTextEditor.
   Substituível pela geração real da SIA quando o backend conectar. */
function buildDescriptionHtml(state: NovaVagaState): string {
  const title = escapeHtml(state.title || 'Vaga');
  const area = escapeHtml(labelFor(AREA_OPTIONS, state.area, 'área a definir'));
  const level = labelFor(LEVEL_OPTIONS, state.level, 'nível a definir');
  const schooling = escapeHtml(labelFor(SCHOOLING_OPTIONS, state.schooling, 'sem requisito específico'));
  const contract = escapeHtml(labelFor(CONTRACT_TYPE_OPTIONS, state.contractType, 'a definir'));
  const period = labelFor(PERIOD_OPTIONS, state.period, 'a combinar');
  const hours = escapeHtml(labelFor(WORKING_HOURS_OPTIONS, state.workingHours, 'a combinar'));
  return [
    `<h1>${title}</h1>`,
    '<h2>Sobre a vaga</h2>',
    `<p>Estamos contratando um(a) <strong>${title}</strong> para integrar nosso time de ${area}, em uma posição ${escapeHtml(level.toLowerCase())} e regime ${escapeHtml(period.toLowerCase())}.</p>`,
    '<h2>Responsabilidades</h2>',
    `<ul><li>Atuar de forma protagonista nos desafios de ${area}, propondo e executando soluções com qualidade.</li><li>Colaborar com times multidisciplinares e evoluir os processos continuamente.</li><li>Garantir entregas alinhadas aos objetivos estratégicos da empresa.</li></ul>`,
    '<h2>Requisitos</h2>',
    `<ul><li>Formação ${schooling}.</li><li>Experiência compatível com o nível ${escapeHtml(level.toLowerCase())}.</li><li>Boa comunicação e postura colaborativa.</li></ul>`,
    '<hr>',
    '<h2>O que oferecemos</h2>',
    `<ul><li>Contrato ${contract}, ${escapeHtml(period.toLowerCase())}, horário ${hours}.</li><li>Pacote de benefícios competitivo e cultura de desenvolvimento contínuo.</li></ul>`,
  ].join('');
}

export function DetalhesVagaStep({
  state,
  errors,
  set,
  titleInputRef,
  canGenerateDescription,
}: DetalhesVagaStepProps) {
  /* Idiomas com bandeira SVG · lógica completa documentada em
     data/language-options-with-flags.tsx · reusado também no step 2. */
  const languageOptions = getLanguageOptionsWithFlags();
  const conf = state.confidencialidade;
  const { show: showToast } = useToast();
  const editorRef = useRef<SiaTextEditorHandle>(null);

  /* Recomendações mostradas no painel da SIA · derivadas do formulário. */
  const recommendations = [
    labelFor(AREA_OPTIONS, state.area, ''),
    labelFor(LEVEL_OPTIONS, state.level, ''),
    labelFor(CONTRACT_TYPE_OPTIONS, state.contractType, ''),
  ].filter(Boolean);

  /* "Gerar" da SIA · mock · monta a descrição a partir do formulário e aplica
     no editor via ref. Gated por canGenerateDescription (título+área+contrato). */
  const handleGenerate = useCallback(async () => {
    if (!canGenerateDescription) {
      showToast({
        message: 'Preencha título, área e tipo de contrato pra gerar com a SIA',
        variant: 'error',
      });
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 1200));
    const html = buildDescriptionHtml(state);
    editorRef.current?.setContent(html);
    set('description', html);
    showToast({ message: 'Descrição gerada pela SIA', variant: 'success' });
  }, [canGenerateDescription, state, set, showToast]);

  return (
    <div className={styles.stack}>
      {/* ─── Seção 1 · Informações básicas ─── */}
      <SectionCard
        iconName="briefcase-01"
        tone="brand"
        title="Informações básicas"
        subtitle="Comece pelo essencial"
      >
        <Input
          id="job-title"
          ref={titleInputRef}
          label="Título da vaga"
          required
          type="text"
          value={state.title}
          onChange={(e) => set('title', e.target.value)}
          placeholder="Ex: Desenvolvedor Front-end Sênior"
          error={errors.title}
        />

        <div className={styles.row2}>
          <Select
            id="job-area"
            label="Área"
            value={state.area}
            options={AREA_OPTIONS}
            onChange={(v) => set('area', v)}
            placeholder="Selecione uma área"
          />
          <Select
            id="job-level"
            label="Nível"
            value={state.level}
            options={LEVEL_OPTIONS}
            onChange={(v) => set('level', v)}
            placeholder="Selecione um nível"
          />
        </div>

        <Select
          id="job-schooling"
          label="Escolaridade"
          value={state.schooling}
          options={SCHOOLING_OPTIONS}
          onChange={(v) => set('schooling', v)}
          placeholder="Selecione a escolaridade"
        />

        <div className={styles.row2}>
          <DatePicker
            id="job-opened-at"
            label="Data de abertura"
            value={isoToDate(state.openedAt)}
            onChange={(d) => set('openedAt', dateToISO(d))}
          />
          <DatePicker
            id="job-closed-at"
            label="Data de fechamento"
            value={isoToDate(state.closedAt)}
            onChange={(d) => set('closedAt', dateToISO(d))}
          />
        </div>

        <Select
          id="job-language"
          label="Idioma"
          value={state.language}
          options={languageOptions}
          onChange={(v) => set('language', v)}
          placeholder="Selecione um idioma"
        />
      </SectionCard>

      {/* ─── Seção 2 · Informações de localização ─── */}
      <SectionCard
        iconName="marker-pin-01"
        tone="success"
        title="Informações de localização"
        subtitle="Informe a localização da vaga"
      >
        <Input
          id="job-address"
          label="Endereço do escritório"
          type="text"
          value={state.address}
          onChange={(e) => set('address', e.target.value)}
          placeholder="Ex: Av. Paulista, 2020, São Paulo, Brasil"
        />

        <hr className={styles.divider} aria-hidden="true" />

        <p className={styles.label}>Modalidade</p>

        <ModalidadePicker
          value={state.modalidade}
          onChange={(v) => set('modalidade', v)}
        />

        {state.modalidade === 'hibrido' && (
          <div className={styles.hibridoRow}>
            <Input
              id="days-in-office"
              label="Nº de dias para comparecer no escritório"
              type="number"
              min={1}
              max={7}
              value={state.daysInOffice}
              onChange={(e) => set('daysInOffice', e.target.value)}
              placeholder="Ex: 2"
            />
            <ToggleField
              label="Candidato pode negociar nº de dias para ir ao escritório"
              checked={state.negotiableDays}
              onChange={(checked) => set('negotiableDays', checked)}
            />
          </div>
        )}
      </SectionCard>

      {/* ─── Seção 3 · Informações de contrato ─── */}
      <SectionCard
        iconName="file-check-02"
        tone="orange"
        title="Informações de contrato"
        subtitle="Detalhes contratuais e remuneração"
      >
        <Select
          id="job-contract-type"
          label="Tipo de contrato"
          value={state.contractType}
          options={CONTRACT_TYPE_OPTIONS}
          onChange={(v) => set('contractType', v)}
          placeholder="Selecione o tipo de contrato"
        />

        <Select
          id="job-period"
          label="Período"
          value={state.period}
          options={PERIOD_OPTIONS}
          onChange={(v) => set('period', v)}
          placeholder="Selecione o período"
        />

        <Select
          id="job-working-hours"
          label="Horário de trabalho"
          value={state.workingHours}
          options={WORKING_HOURS_OPTIONS}
          onChange={(v) => set('workingHours', v)}
          placeholder="Selecione o horário"
        />

        <Input
          id="job-salary"
          label="Oferta salarial"
          type="text"
          inputMode="decimal"
          value={state.salary}
          onChange={(e) => set('salary', e.target.value)}
          placeholder="0,00"
          prefix={state.currency === 'BRL' ? 'R$' : state.currency === 'USD' ? '$' : '€'}
        />

        <hr className={styles.divider} aria-hidden="true" />

        <ToggleField
          label="Salário a combinar"
          checked={state.salaryToBeDiscussed}
          onChange={(checked) => set('salaryToBeDiscussed', checked)}
        />
      </SectionCard>

      {/* ─── Seção 4 · Confidencialidade ─── */}
      <SectionCard
        iconName="lock-01"
        tone="gray"
        title="Confidencialidade"
        subtitle="Defina quais informações serão confidenciais"
      >
        <ToggleField
          label="Ocultar logo da empresa"
          checked={conf.ocultarLogo}
          onChange={(c) => set('confidencialidade', { ...conf, ocultarLogo: c })}
        />

        <hr className={styles.divider} aria-hidden="true" />

        <ToggleField
          label="Ocultar nome da empresa"
          checked={conf.ocultarNome}
          onChange={(c) => set('confidencialidade', { ...conf, ocultarNome: c })}
        />

        <hr className={styles.divider} aria-hidden="true" />

        <ToggleField
          label="Ocultar salário da vaga"
          checked={conf.ocultarSalario}
          onChange={(c) => set('confidencialidade', { ...conf, ocultarSalario: c })}
        />

        <hr className={styles.divider} aria-hidden="true" />

        <ToggleField
          label="Ocultar endereço da empresa"
          checked={conf.ocultarEndereco}
          onChange={(c) =>
            set('confidencialidade', { ...conf, ocultarEndereco: c })
          }
        />

        {/* Dica de localização · só quando o endereço está oculto. */}
        <AnimatedReveal show={conf.ocultarEndereco}>
          <ToggleField
            label="Adicionar dica de localização da vaga"
            supporting="Adicione uma dica da localização da vaga, por exemplo: Zona Norte em São Paulo"
            checked={conf.adicionarDicaLocalizacao}
            onChange={(c) =>
              set('confidencialidade', { ...conf, adicionarDicaLocalizacao: c })
            }
          />
        </AnimatedReveal>

        <AnimatedReveal show={conf.ocultarEndereco && conf.adicionarDicaLocalizacao}>
          <Input
            id="job-location-hint"
            label="Dica"
            required
            type="text"
            value={conf.dicaLocalizacao}
            onChange={(e) =>
              set('confidencialidade', { ...conf, dicaLocalizacao: e.target.value })
            }
            placeholder="Ex: Zona Norte em São Paulo..."
          />
        </AnimatedReveal>
      </SectionCard>

      {/* ─── Seção 5 · Descrição ─── */}
      <SectionCard
        iconName="edit-04"
        tone="purple"
        title="Descrição"
        subtitle="Conte sobre a vaga · use SIA pra gerar automaticamente"
      >
        <SiaTextEditor
          ref={editorRef}
          defaultValue={state.description}
          onChange={(v) => { if (typeof v === 'string') set('description', v); }}
          placeholder="Descreva a vaga · ou use a SIA pra gerar automaticamente."
          recommendations={recommendations}
          onGenerate={handleGenerate}
          aria-label="Descrição da vaga"
        />
      </SectionCard>
    </div>
  );
}
