import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/global.css';
import '@smartleader/ui/styles.css';
import { ThemeProvider } from './contexts/ThemeProvider';
import { SidebarVariantProvider } from './contexts/SidebarVariantProvider';
import { TopMenuCustomProvider } from './contexts/TopMenuCustomProvider';
import { FontFamilyProvider } from './contexts/FontFamilyProvider';
import { ProfileProvider } from './contexts/ProfileProvider';
import { DevModeProvider } from './contexts/DevModeProvider';
import { LinkedAccountsProvider } from './contexts/LinkedAccountsProvider';
import { NavigationProvider } from './contexts/NavigationProvider';
import { NewsPopProvider } from './contexts/NewsPopProvider';
import { NotificationCentralProvider } from './contexts/NotificationCentralProvider';
import { OnboardingProvider } from './contexts/OnboardingProvider';
import { SiaBridge } from './contexts/SiaBridge';
import App from './App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <FontFamilyProvider>
        <ProfileProvider>
          <LinkedAccountsProvider>
            <DevModeProvider>
              <NavigationProvider>
                <SidebarVariantProvider>
                  <TopMenuCustomProvider>
                    <NewsPopProvider>
                      <NotificationCentralProvider>
                        <OnboardingProvider>
                          <SiaBridge>
                            <App />
                          </SiaBridge>
                        </OnboardingProvider>
                      </NotificationCentralProvider>
                    </NewsPopProvider>
                  </TopMenuCustomProvider>
                </SidebarVariantProvider>
              </NavigationProvider>
            </DevModeProvider>
          </LinkedAccountsProvider>
        </ProfileProvider>
      </FontFamilyProvider>
    </ThemeProvider>
  </StrictMode>,
);
