import { useEffect, useId, useRef } from 'react';
import { AvatarLabelGroup, Icon, Select } from '@smartleader/ui';
import { COLLABORATORS, getCollaboratorMeta } from '../logic/collaborators';
import { getAvatarUrl } from '../logic/avatars';
import { getInitials } from '../logic/format';

interface ResponsibleSelectProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  required?: boolean;
  placeholder?: string;
  hint?: string;
  autoFocus?: boolean;
  /** Disparado quando a busca é dispensada sem trocar (Escape/clique fora). */
  onClose?: () => void;
}

/**
 * Combobox de Responsável · o `Select` do DS sobre a lista de colaboradores.
 *
 * Era um combobox próprio (busca, commit só por opção, reverte no blur) até
 * 25/10/2026 · o `Select` do DS já faz tudo isso, e com `label` aceitando
 * `ReactNode` dá pra manter o avatar na opção (`triggerText` cobre o trigger,
 * que é um input e só recebe texto).
 *
 * `autoFocus` e `onClose` existem para o `ResponsibleField`, que troca o card de
 * identidade pela busca ao clicar e precisa voltar quando a pessoa desiste. O DS
 * não tem essas duas portas, então ficam aqui: o foco vai no input de dentro (o
 * `Select` abre o painel sozinho ao receber foco) e a dispensa é escutada no
 * wrapper. Nada de estilo do pacote é tocado.
 */
export default function ResponsibleSelect({
  value,
  onChange,
  label = 'Responsável',
  required,
  placeholder = 'Buscar colaborador...',
  hint,
  autoFocus,
  onClose,
}: ResponsibleSelectProps) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!autoFocus) return;
    rootRef.current?.querySelector('input')?.focus();
  }, [autoFocus]);

  useEffect(() => {
    if (!onClose) return;
    const naLista = (alvo: Node) =>
      rootRef.current?.contains(alvo) ||
      /* O painel do Select é renderizado em portal · não está dentro do wrapper. */
      (alvo instanceof Element && alvo.closest('[role="listbox"]') !== null);
    const onPointer = (event: MouseEvent) => {
      if (!naLista(event.target as Node)) onClose();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const options = COLLABORATORS.map(name => {
    const meta = getCollaboratorMeta(name);
    const cargoSetor = meta ? `${meta.role} · ${meta.sector}` : undefined;
    return {
      value: name,
      /* Mesma anatomia do card de identidade logo abaixo do campo
         (`ResponsibleIdentity`) · avatar, nome, cargo · setor. Só o nome não basta
         pra escolher: há homônimo de cargo na lista e o setor do KR sai daqui. */
      label: (
        <AvatarLabelGroup
          size="sm"
          src={getAvatarUrl(name)}
          initials={getInitials(name)}
          title={name}
          supportingText={cargoSetor}
        />
      ),
      /* O trigger é um input · sem isto ele fica vazio, porque o label é ReactNode. */
      triggerText: name,
      /* Busca também por cargo e setor · "Marketing" acha quem é de Marketing. */
      searchText: cargoSetor ? `${name} ${cargoSetor}` : name,
    };
  });

  return (
    <div ref={rootRef}>
      <Select
        id={id}
        label={label}
        required={required}
        hint={hint}
        placeholder={placeholder}
        iconLeading={<Icon name="user-01" size={16} />}
        options={options}
        value={value}
        onChange={onChange}
      />
    </div>
  );
}
