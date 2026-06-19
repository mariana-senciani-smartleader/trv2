import * as Flags from 'country-flag-icons/react/3x2';
import { LANGUAGE_OPTIONS } from './languages';

/* Util compartilhado · gera options pro Select (sml-ui) com bandeira SVG no leading.
   Windows não renderiza flag emoji como bandeira (Microsoft não envia glifos por
   questão política). Convertemos cada Regional Indicator Symbol pro country code
   ISO 3166-1 alpha-2 (offset 127397 entre U+1F1E6-FF e A-Z) e renderizamos o
   SVG do country-flag-icons.

   Consumidores:
   · DetalhesVagaStep (step 1 · campo único de Idioma)
   · IdiomasPreview (step 2 · form de adicionar idiomas no formulário de aplicação) */

export interface LanguageSelectOption {
  value: string;
  label: string;
  leading: React.ReactNode;
}

export function getLanguageOptionsWithFlags(): LanguageSelectOption[] {
  return LANGUAGE_OPTIONS.map((lang) => {
    const code = [...lang.flag]
      .map((c) => String.fromCharCode((c.codePointAt(0) ?? 0) - 127397))
      .join('') as keyof typeof Flags;
    const Flag = Flags[code];
    return {
      value: lang.value,
      label: lang.label,
      leading: Flag ? (
        <Flag style={{ width: 20, height: 14, borderRadius: 2 }} />
      ) : null,
    };
  });
}
