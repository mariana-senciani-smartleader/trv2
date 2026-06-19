import type { ReactNode } from 'react';
import { SectionCard } from '../../NovaVaga/SectionCard/SectionCard';
import {
  APLICACAO_SECTIONS,
  type AplicacaoConfig,
  type AplicacaoSection,
} from '../../../data/aplicacao-fields';
import { AnimatedReveal } from '../AnimatedReveal';
import { InformacoesPessoaisPreview } from '../preview-sections/InformacoesPessoaisPreview';
import { AnexosPreview } from '../preview-sections/AnexosPreview';
import { ExperienciaPreview } from '../preview-sections/ExperienciaPreview';
import { EducacaoPreview } from '../preview-sections/EducacaoPreview';
import { CertificacoesPreview } from '../preview-sections/CertificacoesPreview';
import { HabilidadesPreview } from '../preview-sections/HabilidadesPreview';
import { IdiomasPreview } from '../preview-sections/IdiomasPreview';
import { RedesSociaisPreview } from '../preview-sections/RedesSociaisPreview';
import { ComoEncontrouPreview } from '../preview-sections/ComoEncontrouPreview';
import styles from './AplicacaoPreview.module.css';

export interface AplicacaoPreviewProps {
  config: AplicacaoConfig;
}

/* Resolve qual conteúdo renderiza dentro do SectionCard baseado no
   section.id. Phase B preenche 4 seções · as outras 5 (Experiência,
   Educação, Certificações, Idiomas, Redes sociais) ficam com placeholder
   "Em construção · Phase C" até serem implementadas. */
function renderSectionContent(
  section: AplicacaoSection,
  config: AplicacaoConfig,
): ReactNode {
  switch (section.id) {
    case 'informacoes-pessoais':
      return <InformacoesPessoaisPreview config={config} />;
    case 'anexos':
      return <AnexosPreview config={config} />;
    case 'experiencia':
      return <ExperienciaPreview config={config} />;
    case 'educacao':
      return <EducacaoPreview config={config} />;
    case 'certificacoes':
      return <CertificacoesPreview config={config} />;
    case 'habilidades':
      return <HabilidadesPreview config={config} />;
    case 'idiomas':
      return <IdiomasPreview config={config} />;
    case 'redes-sociais':
      return <RedesSociaisPreview config={config} />;
    case 'como-encontrou':
      return <ComoEncontrouPreview config={config} />;
    default:
      return null;
  }
}

/* Coluna direita · "Preview do formulário".

   Cada PreviewSection usa SectionCard com `minimal` (ícone cinza inline,
   sem círculo colorido · matches Figma 39:3796).

   Visibilidade da seção:
   · Informações pessoais é caso especial · sempre renderiza, mesmo com
     todos os campos `hidden` (Nome e Email são obrigatórios implícitos).
   · Outras seções: o PRIMEIRO campo de `section.fields` é o **master**
     · se o master é 'hidden', a seção inteira some. Os campos secundários
     (ex · `salarioExperiencia`, `dataExpiracaoCertificacao`) controlam só
     a visibilidade do sub-campo dentro do form, não da seção.

   Cada SectionCard é envelopado em AnimatedReveal · ao trocar o radio
   pra "Não" no AplicacaoConfig, a seção colapsa com transição suave
   (grid-template-rows trick + fade). */
export function AplicacaoPreview({ config }: AplicacaoPreviewProps) {
  return (
    <div className={styles.stack}>
      <header className={styles.header}>
        <h2 className={styles.title}>Preview do formulário</h2>
        <p className={styles.subtitle}>
          Veja em tempo real o formulário que o candidato irá preencher
        </p>
      </header>

      {APLICACAO_SECTIONS.map((section) => {
        /* "Informações pessoais" não tem master · sempre visível. Pras
           outras, primeiro campo do array é o master · controla a
           visibilidade da seção inteira. */
        const masterField = section.fields[0];
        const sectionVisible =
          section.id === 'informacoes-pessoais' ||
          config[masterField.key] !== 'hidden';

        return (
          <AnimatedReveal key={section.id} show={sectionVisible}>
            <div data-section={section.id} className={styles.previewAnchor}>
              <SectionCard
                iconName={section.iconName}
                tone={section.tone}
                title={section.title}
                subtitle={section.subtitle}
                minimal
              >
                {renderSectionContent(section, config)}
              </SectionCard>
            </div>
          </AnimatedReveal>
        );
      })}
    </div>
  );
}
