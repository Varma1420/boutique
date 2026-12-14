import type { ReactNode } from 'react';
import { SmoothScrollProvider } from '@/components/motion';
import { BagDrawer, StoreToast, WishlistDrawer } from '@/components/store';
import { AdaptiveCursor } from '@/components/ui';
import { Navbar } from './Navbar';

interface ShowroomLayoutProps {
  children: ReactNode;
  flushTop?: boolean;
}

/**
 * Global AOTMS responsive showroom shell providing Lenis smooth scroll,
 * skip-to-content accessibility, the integrated Royal Ivory glass Navbar,
 * and global Wishlist & Shopping Bag drawers.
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
        <WishlistDrawer />
        <BagDrawer />
        <StoreToast />
        <AdaptiveCursor />
      </div>
    </SmoothScrollProvider>
  );
}
