import { useState } from 'react';
import { FileUpload, type UploadedFile } from '@smartleader/ui';
import { FieldLabel } from '../../NovaVaga/fields/FieldLabel';
import type { AplicacaoConfig, FieldRequirement } from '../../../data/aplicacao-fields';
import styles from './preview-sections.module.css';

export interface AnexosPreviewProps {
  config: AplicacaoConfig;
}

const isReq = (r: FieldRequirement) => r === 'required';

/* Anexos · só currículo por enquanto. Phase B usa o `<FileUpload>` novo
   do sml-ui em modo controlado · estado local descartável só pra demonstrar
   visualmente o look (drop um PDF/DOC e vê o item aparecer). */
export function AnexosPreview({ config }: AnexosPreviewProps) {
  const [files, setFiles] = useState<UploadedFile[]>([]);

  return (
    <div className={styles.stack}>
      <div className={styles.field}>
        <FieldLabel required={isReq(config.curriculo)}>Currículo</FieldLabel>
        <FileUpload
          accept=".pdf,.doc,.docx"
          hint="PDF, DOC, DOCX (max. 10MB)"
          files={files}
          onFilesAdd={(adds) => {
            const next: UploadedFile[] = adds.map((f, i) => ({
              id: `${Date.now()}-${i}`,
              name: f.name,
              size: f.size,
              type: f.type,
              progress: 100,
              status: 'complete',
              file: f,
            }));
            setFiles((prev) => [...prev, ...next]);
          }}
          onFileRemove={(id) => setFiles((prev) => prev.filter((f) => f.id !== id))}
        />
      </div>
    </div>
  );
}
