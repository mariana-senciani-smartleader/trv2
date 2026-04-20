import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/global.css';
import { ThemeProvider } from './contexts/ThemeContext';
import { SidebarVariantProvider } from './contexts/SidebarVariantContext';
import { TopMenuCustomProvider } from './contexts/TopMenuCustomContext';
import { FontFamilyProvider } from './contexts/FontFamilyContext';
import { ProfileProvider } from './contexts/ProfileContext';
import { DevModeProvider } from './contexts/DevModeContext';
import { LinkedAccountsProvider } from './contexts/LinkedAccountsContext';
import { NavigationProvider } from './contexts/NavigationContext';
import { NewsPopProvider } from './contexts/NewsPopContext';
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
                      <App />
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
