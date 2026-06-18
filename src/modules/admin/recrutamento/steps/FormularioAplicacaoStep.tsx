import { useRef } from 'react';
import { AplicacaoConfig } from '../components/Aplicacao/AplicacaoConfig/AplicacaoConfig';
import { AplicacaoPreview } from '../components/Aplicacao/AplicacaoPreview/AplicacaoPreview';
import {
  APLICACAO_SECTIONS,
  type AplicacaoConfig as AplicacaoConfigType,
  type AplicacaoFieldKey,
  type FieldRequirement,
} from '../data/aplicacao-fields';
import { useScrollSync } from '../hooks/useScrollSync';
import styles from './FormularioAplicacaoStep.module.css';

export interface FormularioAplicacaoStepProps {
  config: AplicacaoConfigType;
  setAplicacaoField: (
    field: AplicacaoFieldKey,
    value: FieldRequirement,
  ) => void;
}

/* Step 2 do wizard Nova Vaga · layout 2 colunas (config esquerda, preview
   direita). Phase A · estrutura completa funcionando; preview ainda é
   placeholder por seção (preenchemos em Phase B). */
export function FormularioAplicacaoStep({
  config,
  setAplicacaoField,
}: FormularioAplicacaoStepProps) {
  const configColRef = useRef<HTMLElement>(null);
  const previewColRef = useRef<HTMLDivElement>(null);

  /* Assinatura das seções visíveis · re-observa o scroll-spy quando uma seção
     monta/desmonta no preview (master vira "Não" ou volta a aparecer). */
  const visibleSig = APLICACAO_SECTIONS.map((s) =>
    s.id === 'informacoes-pessoais' || config[s.fields[0].key] !== 'hidden'
      ? '1'
      : '0',
  ).join('');

  const { scrollPreviewTo } = useScrollSync({
    configColRef,
    previewColRef,
    revision: visibleSig,
  });

  return (
    <div className={styles.twoColumn}>
      <aside className={styles.configCol} ref={configColRef}>
        <AplicacaoConfig
          config={config}
          onChange={setAplicacaoField}
          onSectionActivate={scrollPreviewTo}
        />
      </aside>
      {/* div em vez de main · evita main aninhado dentro do ContentContainer
         (que já é um <main>). Acessibilidade prefere um único landmark main. */}
      <div className={styles.previewCol} ref={previewColRef}>
        <AplicacaoPreview config={config} />
      </div>
    </div>
  );
}
