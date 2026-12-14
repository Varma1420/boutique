import type { ReactNode } from 'react';
import { SmoothScrollProvider } from '@/components/motion';
import { Navbar } from './Navbar';

interface ShowroomLayoutProps {
  children: ReactNode;
  flushTop?: boolean;
}

/**
 * Global AOTMS responsive showroom shell providing Lenis smooth scroll,
 * skip-to-content accessibility, and the floating white glass Navbar.
 */
export function ShowroomLayout({ children, flushTop = false }: ShowroomLayoutProps) {
  return (
    <SmoothScrollProvider>
      <div id="top">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <Navbar />
        <main
          id="main-content"
          className={flushTop ? 'aotms-main aotms-main--flush' : 'aotms-main'}
          tabIndex={-1}
        >
          {children}
        </main>
      </div>
    </SmoothScrollProvider>
  );
}
