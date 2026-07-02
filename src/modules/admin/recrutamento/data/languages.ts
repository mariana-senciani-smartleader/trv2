/* ~50 idiomas com bandeira do país de origem · ordem por frequência de uso
   em vagas globais. O ISO code do idioma vai no `value`; a bandeira emoji
   representa o país predominante (escolhas práticas, não exaustivas). */

export interface LanguageOption {
  value: string;
  label: string;
  flag: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { value: 'pt', label: 'Português', flag: '🇧🇷' },
  { value: 'en', label: 'Inglês', flag: '🇺🇸' },
  { value: 'es', label: 'Espanhol', flag: '🇪🇸' },
  { value: 'fr', label: 'Francês', flag: '🇫🇷' },
  { value: 'de', label: 'Alemão', flag: '🇩🇪' },
  { value: 'it', label: 'Italiano', flag: '🇮🇹' },
  { value: 'ja', label: 'Japonês', flag: '🇯🇵' },
  { value: 'zh', label: 'Chinês (Mandarim)', flag: '🇨🇳' },
  { value: 'ko', label: 'Coreano', flag: '🇰🇷' },
  { value: 'ru', label: 'Russo', flag: '🇷🇺' },
  { value: 'ar', label: 'Árabe', flag: '🇸🇦' },
  { value: 'hi', label: 'Hindi', flag: '🇮🇳' },
  { value: 'nl', label: 'Holandês', flag: '🇳🇱' },
  { value: 'sv', label: 'Sueco', flag: '🇸🇪' },
  { value: 'no', label: 'Norueguês', flag: '🇳🇴' },
  { value: 'da', label: 'Dinamarquês', flag: '🇩🇰' },
  { value: 'fi', label: 'Finlandês', flag: '🇫🇮' },
  { value: 'pl', label: 'Polonês', flag: '🇵🇱' },
  { value: 'cs', label: 'Tcheco', flag: '🇨🇿' },
  { value: 'hu', label: 'Húngaro', flag: '🇭🇺' },
  { value: 'ro', label: 'Romeno', flag: '🇷🇴' },
  { value: 'el', label: 'Grego', flag: '🇬🇷' },
  { value: 'tr', label: 'Turco', flag: '🇹🇷' },
  { value: 'he', label: 'Hebraico', flag: '🇮🇱' },
  { value: 'th', label: 'Tailandês', flag: '🇹🇭' },
  { value: 'vi', label: 'Vietnamita', flag: '🇻🇳' },
  { value: 'id', label: 'Indonésio', flag: '🇮🇩' },
  { value: 'fil', label: 'Filipino', flag: '🇵🇭' },
  { value: 'ms', label: 'Malaio', flag: '🇲🇾' },
  { value: 'bn', label: 'Bengali', flag: '🇧🇩' },
  { value: 'ur', label: 'Urdu', flag: '🇵🇰' },
  { value: 'fa', label: 'Persa', flag: '🇮🇷' },
  { value: 'uk', label: 'Ucraniano', flag: '🇺🇦' },
  { value: 'bg', label: 'Búlgaro', flag: '🇧🇬' },
  { value: 'sr', label: 'Sérvio', flag: '🇷🇸' },
  { value: 'hr', label: 'Croata', flag: '🇭🇷' },
  { value: 'sl', label: 'Esloveno', flag: '🇸🇮' },
  { value: 'sk', label: 'Eslovaco', flag: '🇸🇰' },
  { value: 'et', label: 'Estoniano', flag: '🇪🇪' },
  { value: 'lv', label: 'Letão', flag: '🇱🇻' },
  { value: 'lt', label: 'Lituano', flag: '🇱🇹' },
  { value: 'af', label: 'Africâner', flag: '🇿🇦' },
  { value: 'sw', label: 'Swahili', flag: '🇰🇪' },
  { value: 'ca', label: 'Catalão', flag: '🇪🇸' },
  { value: 'eu', label: 'Basco', flag: '🇪🇸' },
  { value: 'gl', label: 'Galego', flag: '🇪🇸' },
  { value: 'is', label: 'Islandês', flag: '🇮🇸' },
  { value: 'mt', label: 'Maltês', flag: '🇲🇹' },
  { value: 'sq', label: 'Albanês', flag: '🇦🇱' },
  { value: 'bs', label: 'Bósnio', flag: '🇧🇦' },
];
