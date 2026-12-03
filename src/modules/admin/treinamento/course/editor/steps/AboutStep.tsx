import { useRef, useState } from 'react';
import { Button, CharCounter, Icon, Input, MultiSelect, Textarea, Toggle } from '@smartleader/ui';
import { CATEGORY_OPTIONS, categoryLabel } from '../../data/courseStore';
import { certificateName, getCertificateTemplate, useCertificateVersion } from '../../data/certificateStore';
import type { Course } from '../../types';
import { FormCard } from '../components/FormCard';
import { CoverGalleryModal } from '../modals/CoverGalleryModal';
import { CertificateManagerModal } from '../certificates/CertificateManagerModal';
import { CertificateCanvas } from '../certificates/CertificateCanvas';
import { SAMPLE_CONTENT } from '../certificates/certificateContent';
import type { CourseEdit } from '../useCourseEditor';
import styles from './steps.module.css';

const DESCRIPTION_MAX = 2000;

export interface AboutStepProps {
  course: Course;
  edit: CourseEdit;
}

/**
 * Sobre o curso · o que antes ficava espalhado em modais (categorias,
 * configurações do conteúdo, custo) agora são cards visíveis nesta etapa.
 */
export function AboutStep({ course, edit }: AboutStepProps) {
  useCertificateVersion();
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [certificateOpen, setCertificateOpen] = useState(false);
  const [focusOutcome, setFocusOutcome] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  /* Categorias criadas no campo entram como opção pra continuarem visíveis. */
  const categoryOptions = [
    ...CATEGORY_OPTIONS,
    ...course.categoryIds
      .filter((id) => !CATEGORY_OPTIONS.some((option) => option.value === id))
      .map((id) => ({ value: id, label: categoryLabel(id) })),
  ];

  const handleCoverFile = (file: File | undefined) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const url = reader.result;
        edit((current) => ({ ...current, cover: { url, source: 'upload' } }));
      }
    };
    reader.readAsDataURL(file);
  };

  const updateOutcome = (index: number, value: string) =>
    edit((current) => ({
      ...current,
      learningOutcomes: current.learningOutcomes.map((item, position) => (position === index ? value : item)),
    }));

  const selectedCertificate = getCertificateTemplate(course.certificate.templateId);
  const certificate = certificateName(course.certificate.templateId);

  return (
    <div className={styles.step}>
      <header className={styles.stepHeader}>
        <div className={styles.stepHeading}>
          <h2 className={styles.stepTitle}>Sobre o curso</h2>
          <p className={styles.stepSubtitle}>
            Informações que apresentam o que o colaborador deve esperar. <span className={styles.required}>*</span>{' '}
            campos obrigatórios para publicar.
          </p>
        </div>
      </header>

      <FormCard title="Informações básicas">
        <Input
          id="course-title"
          label="Título"
          required
          placeholder="Ex.: Liderança na era da IA"
          value={course.title}
          onChange={(event) => {
            const title = event.target.value;
            edit((current) => ({ ...current, title }));
          }}
        />
        <div className={styles.fieldWithCounter}>
          <Textarea
            id="course-description"
            label="Descrição do curso"
            required
            rows={5}
            maxLength={DESCRIPTION_MAX}
            placeholder="Fale do que se trata o curso, de forma clara e breve."
            value={course.description}
            onChange={(event) => {
              const description = event.target.value;
              edit((current) => ({ ...current, description }));
            }}
          />
          <CharCounter className={styles.counter} count={course.description.length} max={DESCRIPTION_MAX} />
        </div>
        <MultiSelect
          id="course-categories"
          label="Categorias"
          required
          placeholder="Buscar ou criar categoria"
          hint="Digite para buscar · uma categoria nova é criada ao confirmar o nome."
          creatable
          options={categoryOptions}
          value={course.categoryIds}
          onChange={(categoryIds) => edit((current) => ({ ...current, categoryIds }))}
        />
      </FormCard>

      <FormCard title="Custo do treinamento" description="Valor financeiro utilizado para a criação do treinamento.">
        <div className={styles.narrowField}>
          <Input
            id="course-cost"
            label="Valor"
            prefix="R$"
            inputMode="decimal"
            placeholder="0,00"
            value={course.cost}
            onChange={(event) => {
              const cost = event.target.value;
              edit((current) => ({ ...current, cost }));
            }}
          />
        </div>
      </FormCard>

      <FormCard
        title="Capa"
        requirement="required"
        description="PNG ou JPG (até 800×450 px e 20 MB) ou uma imagem do banco Unsplash."
      >
        <div className={styles.cover}>
          {course.cover ? (
            <img className={styles.coverImage} src={course.cover.url} alt="Capa do curso" />
          ) : (
            <div className={styles.coverEmpty}>
              <Icon name="image-01" size={24} />
              <span>Nenhuma capa selecionada</span>
            </div>
          )}
        </div>
        <div className={styles.inlineActions}>
          <Button variant="secondary" iconLeading={<Icon name="image-01" size={16} />} onClick={() => setGalleryOpen(true)}>
            Banco de imagens
          </Button>
          <Button
            variant="secondary"
            iconLeading={<Icon name="upload-01" size={16} />}
            onClick={() => fileInputRef.current?.click()}
          >
            Enviar arquivo
          </Button>
          {course.cover && (
            <Button variant="destructive-tertiary" onClick={() => edit((current) => ({ ...current, cover: null }))}>
              Remover capa
            </Button>
          )}
        </div>
        <input
          ref={fileInputRef}
          className={styles.hiddenInput}
          type="file"
          accept="image/png,image/jpeg"
          aria-label="Enviar imagem de capa"
          onChange={(event) => {
            handleCoverFile(event.target.files?.[0]);
            event.target.value = '';
          }}
        />
      </FormCard>

      <FormCard title="O que vai aprender" requirement="optional" description="Pontos de aprendizado exibidos na página do curso.">
        {course.learningOutcomes.length === 0 ? (
          <p className={styles.muted}>Nenhum item ainda · adicione o que o colaborador vai aprender.</p>
        ) : (
          <ol className={styles.outcomes}>
            {course.learningOutcomes.map((item, index) => (
              <li key={index} className={styles.outcome}>
                <span className={styles.outcomeNumber} aria-hidden="true">
                  {index + 1}
                </span>
                <div className={styles.grow}>
                  <Input
                    id={`course-outcome-${index}`}
                    aria-label={`Aprendizado ${index + 1}`}
                    placeholder="Descreva um aprendizado do curso"
                    autoFocus={focusOutcome === index}
                    value={item}
                    onChange={(event) => updateOutcome(index, event.target.value)}
                  />
                </div>
                <button
                  type="button"
                  className={styles.iconButton}
                  aria-label={`Remover aprendizado ${index + 1}`}
                  onClick={() =>
                    edit((current) => ({
                      ...current,
                      learningOutcomes: current.learningOutcomes.filter((_, position) => position !== index),
                    }))
                  }
                >
                  <Icon name="trash-03" size={16} />
                </button>
              </li>
            ))}
          </ol>
        )}
        <div>
          <Button
            variant="tertiary"
            iconLeading={<Icon name="plus" size={16} />}
            onClick={() => {
              setFocusOutcome(course.learningOutcomes.length);
              edit((current) => ({ ...current, learningOutcomes: [...current.learningOutcomes, ''] }));
            }}
          >
            Adicionar opção
          </Button>
        </div>
      </FormCard>

      <FormCard title="Configurações do conteúdo" description="Como o curso aparece e é percorrido pelo colaborador.">
        <div className={styles.toggles}>
          <Toggle
            label="Destacar esse conteúdo"
            supportingText="Exibido no banner de destaques para o colaborador."
            checked={course.settings.featured}
            onChange={(featured) => edit((current) => ({ ...current, settings: { ...current.settings, featured } }))}
          />
          <Toggle
            label="Ocultar conteúdo fora das trilhas"
            supportingText="Quando estiver em uma trilha, só fica visível dentro dela."
            checked={course.settings.hideOutsideTrails}
            onChange={(hideOutsideTrails) =>
              edit((current) => ({ ...current, settings: { ...current.settings, hideOutsideTrails } }))
            }
          />
          <Toggle
            label="Navegação sequencial"
            supportingText="A próxima atividade só fica disponível após concluir a atual."
            checked={course.settings.sequentialNavigation}
            onChange={(sequentialNavigation) =>
              edit((current) => ({ ...current, settings: { ...current.settings, sequentialNavigation } }))
            }
          />
        </div>
      </FormCard>

      <FormCard
        title="Certificado"
        requirement="optional"
        description="Envie a arte da sua empresa ou escolha um modelo da base."
        actions={
          <Button variant="secondary" size="sm" onClick={() => setCertificateOpen(true)}>
            {certificate ? 'Trocar modelo' : 'Abrir seletor'}
          </Button>
        }
      >
        {selectedCertificate ? (
          <div className={styles.certificate}>
            <div className={styles.certificatePreview}>
              <CertificateCanvas template={selectedCertificate} content={SAMPLE_CONTENT} />
            </div>
            <p className={styles.muted}>
              Modelo selecionado: <strong className={styles.strong}>{certificate}</strong>
            </p>
          </div>
        ) : (
          <p className={styles.muted}>Nenhum modelo selecionado · o curso não concede certificado.</p>
        )}
        <div className={styles.toggles}>
          <Toggle
            label="Exibir versão do conteúdo no certificado"
            checked={course.certificate.showVersion}
            onChange={(showVersion) =>
              edit((current) => ({ ...current, certificate: { ...current.certificate, showVersion } }))
            }
          />
          <Toggle
            label="Exigir assinatura para gerar certificado"
            checked={course.certificate.requireSignature}
            onChange={(requireSignature) =>
              edit((current) => ({ ...current, certificate: { ...current.certificate, requireSignature } }))
            }
          />
        </div>
      </FormCard>

      <CoverGalleryModal
        open={galleryOpen}
        onClose={() => setGalleryOpen(false)}
        onSelect={(url) => edit((current) => ({ ...current, cover: { url, source: 'gallery' } }))}
      />
      {certificateOpen && (
        <CertificateManagerModal
          value={course.certificate.templateId}
          onClose={() => setCertificateOpen(false)}
          onSelect={(templateId) =>
            edit((current) => ({ ...current, certificate: { ...current.certificate, templateId } }))
          }
        />
      )}
    </div>
  );
}
