import { useState } from 'react';
import { getCollaboratorMeta } from '../logic/collaborators';
import ResponsibleSelect from './ResponsibleSelect';
import ResponsibleIdentity from './ResponsibleIdentity';
import formStyles from '../styles/forms.module.css';
import styles from '../styles/responsible.module.css';

interface ResponsibleFieldProps {
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  /** Dica abaixo do campo · acompanha as duas formas (busca e card). */
  hint?: string;
}

/**
 * Campo de Responsável · mostra o **card de identidade** (avatar + nome + cargo ·
 * setor) assim que há alguém escolhido, e o card inteiro é clicável: clicar abre o
 * combobox de busca, que volta pro card ao escolher ou dispensar (Esc/clique fora).
 *
 * **Quem decide a forma é o VALOR, não o perfil** (25/10/2026). Antes o Admin tinha
 * uma exceção por perfil (`alwaysVisible`: busca sempre aberta, com o card repetindo
 * a mesma pessoa logo abaixo). A regra verdadeira era outra: o Admin cria KR sem
 * responsável de propósito (ver o `useState` do `KrFormModal`), e sem ninguém
 * escolhido não existe card a mostrar · era disso que a busca aberta dava conta, não
 * do perfil. Agora o campo nasce em busca quando está vazio, em card quando está
 * preenchido, e isso vale igual para todo mundo.
 *
 * Sem identidade no cadastro (`getCollaboratorMeta`), o card ficaria uma caixa
 * clicável em branco · por isso o `!identidade` força a busca, e não só o vazio.
 */
export default function ResponsibleField({
  value,
  onChange,
  required,
  hint,
}: ResponsibleFieldProps) {
  const identidade = getCollaboratorMeta(value);
  const [trocando, setTrocando] = useState(false);

  if (trocando || !identidade) {
    return (
      <ResponsibleSelect
        value={value}
        onChange={next => {
          onChange(next);
          setTrocando(false);
        }}
        /* Só dispensa pro card quando HÁ card · sem ninguém escolhido, fechar a
           busca deixaria o campo obrigatório sem nenhum controle na tela. */
        onClose={identidade ? () => setTrocando(false) : undefined}
        required={required}
        hint={hint}
        /* Foca só quando foi a pessoa que pediu a troca · no campo que abre vazio,
           roubar o foco tiraria o cursor do Nome, que é onde se começa a preencher. */
        autoFocus={trocando}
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
        onClick={() => setTrocando(true)}
        aria-label="Trocar responsável"
      >
        <ResponsibleIdentity name={value} />
      </button>
      {/* O hint do `Select` do DS some junto com ele ao fechar no card · repete aqui
          pra a dica não depender da forma em que o campo está. */}
      {hint && <p className={formStyles.fieldHint}>{hint}</p>}
    </div>
  );
}
