import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/global.css';
import { ThemeProvider } from './contexts/ThemeContext';
import { SidebarVariantProvider } from './contexts/SidebarVariantContext';
import { TopMenuCustomProvider } from './contexts/TopMenuCustomContext';
import { FontFamilyProvider } from './contexts/FontFamilyContext';
import App from './App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <FontFamilyProvider>
        <SidebarVariantProvider>
          <TopMenuCustomProvider>
            <App />
          </TopMenuCustomProvider>
        </SidebarVariantProvider>
      </FontFamilyProvider>
    </ThemeProvider>
  </StrictMode>,
);
