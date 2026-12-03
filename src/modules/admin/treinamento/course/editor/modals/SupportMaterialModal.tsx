import { useState } from 'react';
import { Button, FileUpload, Icon, Modal } from '@smartleader/ui';
import { registerSessionFile } from '../../data/courseStore';
import type { AttachedFile } from '../../types';
import styles from './modals.module.css';

export interface SupportMaterialModalProps {
  moduleName: string;
  files: AttachedFile[];
  onClose: () => void;
  onSave: (files: AttachedFile[]) => void;
}

/** Material de apoio do módulo · arquivos complementares que o colaborador baixa. */
export function SupportMaterialModal({ moduleName, files, onClose, onSave }: SupportMaterialModalProps) {
  const [draft, setDraft] = useState<AttachedFile[]>(files);

  return (
    <Modal
      open
      onClose={onClose}
      title="Material de apoio"
      subtitle={`Arquivos complementares do ${moduleName}.`}
      size="md"
      featuredIcon={<Icon name="file-attachment-01" size={24} />}
      headerType="horizontalLeftAligned"
      divider
      /* Lista de arquivos · o corpo é que rola. */
      maxHeight="viewport"
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              onSave(draft);
              onClose();
            }}
          >
            Salvar materiais
          </Button>
        </>
      }
    >
      <div className={styles.stack}>
        <FileUpload
          multiple
          hint="Qualquer formato de arquivo"
          files={draft.map((file) => ({ id: file.id, name: file.name, size: file.size, status: 'complete' }))}
          onFilesAdd={(added: File[]) => {
            const registered = added.map((file) => registerSessionFile(file));
            setDraft((current) => [...current, ...registered]);
          }}
          onFileRemove={(id: string) => setDraft((current) => current.filter((file) => file.id !== id))}
        />
      </div>
    </Modal>
  );
}
