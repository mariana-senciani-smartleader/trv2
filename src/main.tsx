import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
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
import { MetasProvider } from './contexts/MetasProvider';
import { MetasOkrVersionProvider } from './contexts/MetasOkrVersionProvider';
import { MetasLeaderViewProvider } from './contexts/MetasLeaderViewProvider';
import { MetasCustomUnitsProvider } from './contexts/MetasCustomUnitsProvider';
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
                                  {/* Metas mais internos · o MetasProvider fica FORA do
                                      MetasLeaderViewProvider de propósito (ele lê o perfil
                                      direto, sem passar pelo leaderView). Não reordenar. */}
                                  <MetasProvider>
                                    <MetasOkrVersionProvider>
                                      <MetasLeaderViewProvider>
                                        <MetasCustomUnitsProvider>
                                          <App />
                                        </MetasCustomUnitsProvider>
                                      </MetasLeaderViewProvider>
                                    </MetasOkrVersionProvider>
                                  </MetasProvider>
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
