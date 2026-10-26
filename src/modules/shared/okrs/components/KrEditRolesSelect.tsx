import { MultiSelect } from '@smartleader/ui';
import { ListChecks } from 'lucide-react';
import type { KrEditRole } from '../logic/visibility';

interface KrEditRolesSelectProps {
  /** Papéis que podem editar KR. "admin" é implícito/fixo · sempre editor. */
  value: KrEditRole[];
  onChange: (roles: KrEditRole[]) => void;
}

/** Papéis opcionais (o Administrador da conta é fixo, fora desta lista).
 *  Ordem por ALCANCE decrescente · administração delegada, gestão, execução. */
const OPTIONAL_ROLES: { value: Exclude<KrEditRole, 'admin'>; label: string }[] = [
  { value: 'admin-unit', label: 'Administrador comum' },
  { value: 'leader', label: 'Gestor' },
  { value: 'collaborator', label: 'Colaborador' },
];

/**
 * Seletor "Quem pode editar KRs" (Configurações) · `MultiSelect` do DS sobre os
 * papéis opcionais.
 *
 * O Administrador da conta é sempre editor e **não entra na lista**. Até
 * 25/10/2026 ele aparecia como um rótulo fixo dentro da caixa, ao lado dos chips,
 * e era isso que obrigava a um controle próprio. O `MultiSelect` dá um X a todo
 * chip, então um "Administrador" ali prometeria uma remoção que não existe ·
 * quem diz que ele é fixo agora é o texto da seção, que é onde se lê uma regra.
 *
 * A normalização continua aqui: toda mudança devolve a lista COM `admin`, pra
 * nenhum consumidor precisar lembrar disso.
 */
export default function KrEditRolesSelect({ value, onChange }: KrEditRolesSelectProps) {
  const selecionados = OPTIONAL_ROLES.filter(r => value.includes(r.value)).map(r => r.value);

  return (
    <MultiSelect
      options={OPTIONAL_ROLES}
      value={selecionados}
      onChange={next => onChange(['admin', ...(next as Exclude<KrEditRole, 'admin'>[])])}
      placeholder="Somente o Administrador"
      selectAll
      iconLeading={<ListChecks size={16} strokeWidth={2} aria-hidden="true" />}
    />
  );
}
