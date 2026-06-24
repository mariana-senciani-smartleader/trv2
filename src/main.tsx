import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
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
import { LinkedAccountsProvider } from './contexts/LinkedAccountsProvider';
import { NavigationProvider } from './contexts/NavigationProvider';
import { NewsPopProvider } from './contexts/NewsPopProvider';
import { OnboardingProvider } from './contexts/OnboardingProvider';
import { SiaBridge } from './contexts/SiaBridge';
import { MetasProvider } from './contexts/MetasProvider';
import { MetasOkrVersionProvider } from './contexts/MetasOkrVersionProvider';
import { MetasLeaderViewProvider } from './contexts/MetasLeaderViewProvider';
import { MetasCustomUnitsProvider } from './contexts/MetasCustomUnitsProvider';
import App from './App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CompanyDefaultsProvider>
      <LanguageProvider>
        <ThemeProvider>
          <FontFamilyProvider>
            <ProfileProvider>
              <LinkedAccountsProvider>
                <DevModeProvider>
                  <NavigationProvider>
                    <SidebarVariantProvider>
                      <TopMenuCustomProvider>
                        <NewsPopProvider>
                          <OnboardingProvider>
                            <SiaBridge>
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
                          </OnboardingProvider>
                        </NewsPopProvider>
                      </TopMenuCustomProvider>
                    </SidebarVariantProvider>
                  </NavigationProvider>
                </DevModeProvider>
              </LinkedAccountsProvider>
            </ProfileProvider>
          </FontFamilyProvider>
        </ThemeProvider>
      </LanguageProvider>
    </CompanyDefaultsProvider>
  </StrictMode>,
);
