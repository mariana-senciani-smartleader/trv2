import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
/* Tokens CANÔNICOS do sml-ui · a fonte de verdade do DS (`packages/tokens/src/
   nutshell/tokens.css`, publicada como `@smartleader/ui-tokens/tokens.css`). O app
   importava só o `legacy-tokens.css`, que é o build do Style Dictionary · nomes
   antigos, `:root` apenas, sem tema escuro.

   Vem ANTES do `global.css` de propósito. O `styles/tokens.css` do Nutshell
   redeclara 153 destes tokens e, com a mesma especificidade, quem vier depois
   ganha · assim o local segue com a última palavra e este arquivo só preenche
   buraco. Medido no app antes de entrar: o canônico não sobrescreve NENHUM valor
   que já resolvia.

   O que ele conserta, medido nos dois temas:

   - A escala de elevação no escuro. O bloco `:root[data-theme='dark']` existe só
     aqui; sem ele `--sl-shadow-xs`…`-xl` ficavam com os valores do tema claro
     (`rgba(10,13,18,.08)`), invisíveis sobre fundo escuro · card com hover não
     lia como levantado.
   - 17 tokens que resolviam VAZIO nos dois temas, entre eles `--sl-bg-tertiary`
     (13 arquivos do app), `--sl-text-disabled` (o item desabilitado do
     DropdownMenu ficava mais escuro que o habilitado), `--sl-border-brand`,
     `--sl-safe-*` e `--sl-touch-target-*`. Vários deles o app não cita, mas os
     componentes do PACOTE sim · o `index.css` do `@smartleader/ui` usa
     `--sl-touch-target-min` 21 vezes, `--sl-bg-tertiary` 10, `--sl-text-disabled`
     6 e `--sl-safe-bottom` 4. É por isso que o buraco aparecia em tela sem
     aparecer em nenhuma busca pelo nosso CSS.

   O `legacy-tokens.css` continua logo abaixo: ele é quem emite os `--sl-color-*`
   que os componentes legacy do pacote consomem, e o canônico não os cobre. */
import '@smartleader/ui-tokens/tokens.css';
import './styles/global.css';
import '@smartleader/ui/styles.css';
/* Tokens legacy do sml-ui · `--sl-color-*` exigidos pelos componentes legacy
   (Checkbox, Toggle, Notification, etc.) que ainda usam o naming antigo. Sem
   isso o Checkbox renderiza invisível (border/background com vars undefined). */
import '@smartleader/ui-tokens/legacy-tokens.css';
import { CompanyDefaultsProvider } from './contexts/CompanyDefaultsProvider';
import { LanguageProvider } from './contexts/LanguageProvider';
import { ThemeProvider } from './contexts/ThemeProvider';
import { SidebarVariantProvider } from './contexts/SidebarVariantProvider';
import { TopMenuCustomProvider } from './contexts/TopMenuCustomProvider';
import { FontFamilyProvider } from './contexts/FontFamilyProvider';
import { ProfileProvider } from './contexts/ProfileProvider';
import { DevModeProvider } from './contexts/DevModeProvider';
import { ComponentPickerProvider } from './contexts/ComponentPickerProvider';
import { LinkedAccountsProvider } from './contexts/LinkedAccountsProvider';
import { NavigationProvider } from './contexts/NavigationProvider';
import { NewsPopProvider } from './contexts/NewsPopProvider';
import { NotificationCentralProvider } from './contexts/NotificationCentralProvider';
import { OnboardingProvider } from './contexts/OnboardingProvider';
import { SiaBridge } from './contexts/SiaBridge';
import { VisibilityFlagsProvider } from './modules/shared/hierarquia/context/VisibilityFlagsProvider';
import App from './App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <CompanyDefaultsProvider>
      <LanguageProvider>
        <ThemeProvider>
          <FontFamilyProvider>
            <ProfileProvider>
              <LinkedAccountsProvider>
                <DevModeProvider>
                <ComponentPickerProvider>
                  <NavigationProvider>
                    <SidebarVariantProvider>
                      <TopMenuCustomProvider>
                        <NewsPopProvider>
                          <NotificationCentralProvider>
                            <OnboardingProvider>
                              {/* Hoisted acima do SiaBridge · a navegação (useNavigationItems)
                                  lê as flags pra esconder o Organograma do menu do colaborador
                                  quando o módulo está OFF. Persiste em localStorage. */}
                              <VisibilityFlagsProvider>
                                <SiaBridge>
                                  <App />
                                </SiaBridge>
                              </VisibilityFlagsProvider>
                            </OnboardingProvider>
                          </NotificationCentralProvider>
                        </NewsPopProvider>
                      </TopMenuCustomProvider>
                    </SidebarVariantProvider>
                  </NavigationProvider>
                </ComponentPickerProvider>
                </DevModeProvider>
              </LinkedAccountsProvider>
            </ProfileProvider>
          </FontFamilyProvider>
        </ThemeProvider>
      </LanguageProvider>
      </CompanyDefaultsProvider>
    </BrowserRouter>
  </StrictMode>,
);
