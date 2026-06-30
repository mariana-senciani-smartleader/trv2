import { useState } from 'react';
import ResponsibleSelect from './ResponsibleSelect';
import ResponsibleIdentity from './ResponsibleIdentity';
import formStyles from '../styles/forms.module.css';
import styles from '../styles/responsible.module.css';

interface ResponsibleFieldProps {
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  /**
   * Mantém o combobox de busca sempre aberto (com o card embaixo), sem a lupa.
   * Usado pra Admin, que troca responsável a todo momento.
   */
  alwaysVisible?: boolean;
}

/**
 * Campo de Responsável · por padrão mostra só o card de identidade (avatar + nome
 * + cargo · setor), e o card inteiro é clicável: clicar abre o combobox de busca,
 * que volta pro card ao escolher alguém ou dispensar (clique fora/Esc/blur). O
 * responsável sempre vem pré-preenchido, então não há estado vazio.
 *
 * Admin (`alwaysVisible`) pula o toggle: input sempre aberto + card embaixo.
 */
export default function ResponsibleField({
  value,
  onChange,
  required,
  alwaysVisible,
}: ResponsibleFieldProps) {
  const [searching, setSearching] = useState(false);

  if (alwaysVisible) {
    return (
      <>
        <ResponsibleSelect value={value} onChange={onChange} required={required} />
        <ResponsibleIdentity name={value} />
      </>
    );
  }

  if (searching) {
    return (
      <ResponsibleSelect
        value={value}
        onChange={next => {
          onChange(next);
          setSearching(false);
        }}
        onClose={() => setSearching(false)}
        required={required}
        autoFocus
      />
    );
  }

  return (
    <div className={formStyles.formField}>
      <span className={formStyles.formLabel}>
        Responsável {required && <span className={formStyles.requiredMark}>*</span>}
      </span>
      <button
        type="button"
        className={styles.cardButton}
        onClick={() => setSearching(true)}
        aria-label="Trocar responsável"
      >
        <ResponsibleIdentity name={value} />
      </button>
    </div>
  );
}
