import { useState } from 'react';
import { Paperclip } from 'lucide-react';
import { Alert, Button, FileUpload, Modal, type UploadedFile } from '@smartleader/ui';

import { MONTH_LONG } from '../rules';
import type { AppraisalAttachment } from '../types';

/* O FileUpload do DS é controlado por `UploadedFile[]`, e o nosso anexo já usa
   o mesmo shape · a conversão só preenche o `status`, que o pacote usa pra
   escolher o ícone. Sem upload real no protótipo, tudo nasce completo. */
function toUploadedFiles(attachments: AppraisalAttachment[]): UploadedFile[] {
  return attachments.map((a) => ({ ...a, status: 'complete' as const }));
}

interface AttachEvidenceModalProps {
  goalTitle: string;
  monthIndex: number;
  attachments: AppraisalAttachment[];
  /** Só muda a copy · o bloqueio de verdade é no salvamento da apuração. */
  evidenceRequired: boolean;
  onClose: () => void;
  onConfirm: (attachments: AppraisalAttachment[]) => void;
}

/* Anexos da apuração de um mês.

   O modal só edita a lista · quem rejeita a apuração sem evidência é o
   `saveAppraisal` do store, porque o card 86ak6tjyf exige a mesma regra no
   backend. Por isso dá pra fechar aqui sem anexar: o bloqueio aparece na
   linha e no rodapé da apuração, não numa trava de diálogo. */
export function AttachEvidenceModal({
  goalTitle,
  monthIndex,
  attachments,
  evidenceRequired,
  onClose,
  onConfirm,
}: AttachEvidenceModalProps) {
  const [files, setFiles] = useState<AppraisalAttachment[]>(attachments);

  const handleAdd = (added: File[]) => {
    setFiles((current) => [
      ...current,
      ...added.map((file, i) => ({
        /* Sem backend pra devolver id · nome + índice basta pra chave estável
           dentro desta lista. */
        id: `${file.name}-${current.length + i}`,
        name: file.name,
        size: file.size,
        type: file.type,
      })),
    ]);
  };

  const handleRemove = (id: string) => {
    setFiles((current) => current.filter((f) => f.id !== id));
  };

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      /* `viewport` · a lista cresce com o uso e o rodapé precisa continuar
         alcançável sem rolar a página. Sem isto o modal cresce junto com o
         conteúdo (o histórico já ocupava 572px vazio numa janela de 800). */
      maxHeight="viewport"
      featuredIcon={<Paperclip size={20} strokeWidth={2} />}
      /* Ícone AO LADO do título · o default (`leftAligned`) empilha, que é a
         forma do diálogo de confirmação compacto, não a de um modal com corpo e
         ações. Mesmo arranjo do WorkflowImportModal e do AdmitteeEditorModal. */
      headerType="horizontalLeftAligned"
      divider
      title="Anexos da apuração"
      subtitle={`${goalTitle} · ${MONTH_LONG[monthIndex]}`}
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={() => onConfirm(files)}>Salvar anexos</Button>
        </>
      }
    >
      {evidenceRequired && files.length === 0 && (
        <Alert
          color="warning"
          size="full-width"
          title="Evidência obrigatória"
          description="Este plano exige pelo menos um arquivo para que a apuração possa ser salva."
        />
      )}

      <FileUpload
        multiple
        files={toUploadedFiles(files)}
        onFilesAdd={handleAdd}
        onFileRemove={handleRemove}
        uploadLabel="Clique para enviar"
        dragLabel="ou arraste e solte"
        hint="PDF, PNG, JPG ou XLSX"
      />
    </Modal>
  );
}
