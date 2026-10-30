import { FileUpload, type UploadedFile } from '@smartleader/ui';
import { ALLOWED_EXTENSIONS } from './types';

/** ".xlsx, .csv" · usado no `accept` e no texto de formatos aceitos. */
const ACCEPT = ALLOWED_EXTENSIONS.join(',');
const FORMATS_LABEL = ALLOWED_EXTENSIONS.join(' e ');

export interface ImportFileFieldProps {
  files: UploadedFile[];
  onFilesAdd: (incoming: File[]) => void;
  onFileRemove: () => void;
  disabled?: boolean;
}

/**
 * Camada de upload do modal de importação · fina camada sobre o `FileUpload` do
 * DS que centraliza o `accept` e o texto de formatos aceitos.
 *
 * Acessibilidade por teclado: a dropzone do `FileUpload` já é operável por
 * teclado (`role="button"`, `tabIndex={0}`, Enter/Espaço abrem o seletor nativo),
 * então quem navega por teclado consegue escolher o arquivo sem depender do
 * mouse. Não há um segundo botão visível de seleção · a designer pediu pra
 * remover por ser redundante com a dropzone.
 */
export function ImportFileField({
  files,
  onFilesAdd,
  onFileRemove,
  disabled = false,
}: ImportFileFieldProps) {
  return (
    <FileUpload
      accept={ACCEPT}
      files={files}
      onFilesAdd={onFilesAdd}
      onFileRemove={onFileRemove}
      disabled={disabled}
      itemVariant="compact"
      uploadLabel="Clique para enviar"
      dragLabel="ou arraste e solte"
      hint={`Formatos aceitos: ${FORMATS_LABEL} · uma meta por linha`}
    />
  );
}
