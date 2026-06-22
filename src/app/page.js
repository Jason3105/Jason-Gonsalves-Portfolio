"use client";

import { useRef, useCallback, useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import LoadingScreen from '@/components/LoadingScreen';
import Navbar from '@/components/Navbar';
import AboutColumn from '@/components/AboutColumn';
import JourneyColumn from '@/components/JourneyColumn';
import WorkColumn from '@/components/WorkColumn';
import IdeasColumn from '@/components/IdeasColumn';
import VaultOverlay from '@/components/VaultOverlay';
import useSystemTheme from '@/hooks/useSystemTheme';
import useImagePreloader from '@/hooks/useImagePreloader';
import { projects, journey } from '@/data/content';

// Collect every image URL that's visible on first load so we can preload them
const repochatProject = journey[0]?.items?.[0]; // Repochat is the first/featured item
const criticalImages = [
  // Profile photo
  '/profile.png',
  // Project logos (local ones that ship with the site)
  ...projects.map((p) => p.logo).filter(Boolean),
  // Project gallery — first image of each project (visible by default)
  ...projects.map((p) => p.images?.[0]).filter(Boolean),
  // RepoChat — preload ALL gallery images (users click this first)
  ...(repochatProject?.images || []),
  // Journey logos (local ones only — skip external URLs to avoid blocking on third-party CDNs)
  ...journey.flatMap((ch) =>
    ch.items.map((it) => it.logo).filter((l) => l && l.startsWith('/'))
  ),
  // Journey gallery — first image of each item
  ...journey.flatMap((ch) =>
    ch.items.map((it) => it.images?.[0]).filter(Boolean)
  ),
];

export default function Home() {
  const [timerDone, setTimerDone] = useState(false);
  const [vaultOpen, setVaultOpen] = useState(false);
  const dashboardRef = useRef(null);

  // Preload all critical images during the loading screen
  const imagesReady = useImagePreloader(criticalImages);

  // App is ready only when BOTH the minimum timer AND images are loaded
  const appLoaded = timerDone && imagesReady;

  // Auto-sync theme with browser preference
  useSystemTheme();

  useEffect(() => {
    // Minimum display time for the loading screen (layout settling + branding)
    const timer = setTimeout(() => {
      setTimerDone(true);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  const scrollPrev = useCallback(() => {
    if (dashboardRef.current) {
      const columnWidth = dashboardRef.current.querySelector('.dash-column')?.offsetWidth || 420;
      dashboardRef.current.scrollBy({ left: -(columnWidth + 28), behavior: 'smooth' });
    }
  }, []);

  const scrollNext = useCallback(() => {
    if (dashboardRef.current) {
      const columnWidth = dashboardRef.current.querySelector('.dash-column')?.offsetWidth || 420;
      dashboardRef.current.scrollBy({ left: columnWidth + 28, behavior: 'smooth' });
    }
  }, []);

  return (
    <>
      <AnimatePresence mode="wait">
        {!appLoaded && <LoadingScreen />}
      </AnimatePresence>

      {appLoaded && (
        <div className="portfolio-wrapper h-full flex flex-col overflow-hidden">
          <Navbar
            onPrev={scrollPrev}
            onNext={scrollNext}
            onVaultOpen={() => setVaultOpen(true)}
          />

          {/* Dashboard — Horizontal Scroll Container */}
          <main
            ref={dashboardRef}
            className="flex-1 flex gap-[var(--spacing-col-gap)] overflow-x-auto overflow-y-hidden hide-scrollbar origin-bottom transition-colors duration-300"
            style={{
              scrollSnapType: 'x mandatory',
              scrollPaddingLeft: 'var(--spacing-layout-x)',
              WebkitOverflowScrolling: 'touch',
              paddingLeft: 'var(--spacing-layout-x)',
              paddingTop: '8px',
              paddingBottom: 'var(--spacing-layout-bottom)',
            }}
          >
            <AboutColumn />
            <JourneyColumn />
            <WorkColumn />
            <IdeasColumn />

            {/* End spacer */}
            <div className="shrink-0 w-1" aria-hidden="true" />
          </main>
        </div>
      )}

      {/* Vault Overlay */}
      <AnimatePresence>
        {vaultOpen && <VaultOverlay onClose={() => setVaultOpen(false)} />}
      </AnimatePresence>
    </>
  );
}
