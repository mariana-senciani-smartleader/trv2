/**
 * Tipos de campo que o cadastro aceita hoje · os 7 que o `GET employees/field-types`
 * devolve (`disabled = 0` e sem `modules`). Radio, checkbox, e-mail, senha e select
 * existem na tabela mas estão desligados; emblema, competência, escala, texto
 * estático e anexo são do construtor de formulário do Feedback.
 *
 * `options` (Lista de opções) é tipo novo, só na apresentação Nova do protótipo ·
 * não existe na produção.
 */
export type FieldTypeId =
  | 'input_single_line'
  | 'only_numbers'
  | 'input_multilines'
  | 'phone_number'
  | 'cellphone_number'
  | 'date'
  | 'time'
  | 'options';

/** As cinco chaves de cada campo · `blocked*` tira a edição, `visible*` tira a leitura. */
export type CustomFieldFlag =
  | 'blockedLeader'
  | 'blockedCollaborator'
  | 'visibleLeader'
  | 'visibleCollaborator'
  | 'availableInFilter';

export type CustomFieldFlags = Record<CustomFieldFlag, boolean>;

export interface CustomField extends CustomFieldFlags {
  id: string;
  /** `description` no backend · é o rótulo que aparece no perfil do colaborador. */
  name: string;
  type: FieldTypeId;
  /** Quantos perfis têm resposta preenchida neste campo · base do aviso de troca de tipo. */
  answeredCount: number;
  /** Texto de ajuda abaixo do campo no perfil (Nova). */
  description: string;
  /** O perfil só é salvo com o campo respondido (Nova). */
  required: boolean;
  /** Lista de opções · respostas possíveis, na ordem em que aparecem (Nova). */
  options: string[];
  /** Lista de opções · permite marcar mais de uma (Nova). */
  multiple: boolean;
}

export type SortDirection = 'asc' | 'desc';
