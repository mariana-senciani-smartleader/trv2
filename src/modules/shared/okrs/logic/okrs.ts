import type { OwnerType } from '../types';

export interface OkrCreationInput {
  title: string;
  responsible: string;
  ownerType: OwnerType;
  /** Só relevante para `ownerType === 'team'`. */
  sector: string;
  /** Só relevante para `ownerType === 'team'`. */
  parentOkrId: string;
}

/**
 * Valida a criação de OKR do card OKR V2 (Criação de OKR · bifurcação por tipo).
 * Retorna a mensagem do **primeiro** erro na ordem do fluxo, ou `null` se válido:
 *   1. campos obrigatórios conforme o tipo (Nome, Responsável · e Setor + OKR pai pra Time);
 *   2. existe ≥1 OKR Organizacional ativo no ciclo (só pra Time).
 *
 * O gate de perfil (Admin/Gestor · Cenários 10/11) é tratado fora: na UI, escondendo
 * o CTA (ver `canCreateOkr`), e no backend. A persistência/rollback/log (Cenários
 * 12/13) também é backend · fora do protótipo.
 */
export function validateOkrCreation(
  input: OkrCreationInput,
  orgOkrCountInCycle: number,
): string | null {
  if (!input.title.trim()) {
    return 'Informe o nome do OKR.';
  }
  if (!input.responsible.trim()) {
    return 'Informe o responsável pelo OKR.';
  }

  if (input.ownerType === 'team') {
    // Pré-condição estrutural antes dos campos do tipo Time: sem OKR Organizacional
    // ativo no ciclo, não há pai possível pra vincular (Cenário 6).
    if (orgOkrCountInCycle < 1) {
      return 'É necessário criar pelo menos um OKR Organizacional ativo no ciclo antes de criar OKRs de Time.';
    }
    if (!input.sector) {
      return 'Selecione o Setor / Área · obrigatório para OKR de Time.';
    }
    if (!input.parentOkrId) {
      return 'Selecione o OKR de Organização (pai) · obrigatório para OKR de Time.';
    }
  }

  return null;
}
