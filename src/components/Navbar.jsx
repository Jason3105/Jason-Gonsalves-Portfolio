import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import AnimatedLogo from './AnimatedLogo';
import ContactCard from './ContactCard';
import { profile } from '../data/content';

export default function Navbar({ onPrev, onNext, onVaultOpen }) {
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <>
      <nav
        className="shrink-0 flex items-center justify-between h-[var(--height-nav)] transition-colors duration-300"
        style={{ paddingLeft: 'var(--spacing-layout-x)', paddingRight: 'var(--spacing-layout-x)' }}
      >
        {/* Logo Area — Split into two click targets */}
        <div className="flex items-center gap-2">
          {/* Icon: Cycles through animated SVGs */}
          <AnimatedLogo />

          {/* Text: Opens Contact Card */}
          <button
            className="navbar-name-btn"
            onClick={() => setContactOpen((prev) => !prev)}
            aria-label="Open contact card"
            type="button"
          >
            {profile.fullName}
          </button>
        </div>

        {/* Right side: Unified Control Pill */}
        <div className="flex items-center bg-[var(--color-bg-secondary)] dark:bg-[var(--color-dark-secondary)] border border-[var(--color-border)] dark:border-[var(--color-dark-border)] rounded-full p-1 shadow-sm transition-colors">
          
          {/* Previous Button */}
          <button
            onClick={onPrev}
            className="hidden lg:flex items-center justify-center w-8 h-8 rounded-full hover:bg-[var(--color-bg-card)] dark:hover:bg-[var(--color-dark-card-hover)] text-[var(--color-text-secondary)] dark:text-[var(--color-dark-text-secondary)] hover:text-[var(--color-text-primary)] dark:hover:text-[var(--color-dark-text)] transition-colors"
            aria-label="Previous column"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>

          {/* Divider */}
          <div className="hidden lg:block w-[1px] h-4 bg-[var(--color-border)] dark:bg-[var(--color-dark-border)] mx-1" />

          {/* Next Button */}
          <button
            onClick={onNext}
            className="hidden lg:flex items-center justify-center w-8 h-8 rounded-full hover:bg-[var(--color-bg-card)] dark:hover:bg-[var(--color-dark-card-hover)] text-[var(--color-text-secondary)] dark:text-[var(--color-dark-text-secondary)] hover:text-[var(--color-text-primary)] dark:hover:text-[var(--color-dark-text)] transition-colors"
            aria-label="Next column"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>

          {/* Divider */}
          <div className="hidden lg:block w-[1px] h-4 bg-[var(--color-border)] dark:bg-[var(--color-dark-border)] mx-1" />

          {/* Vault Button (replaces theme toggle) */}
          <button
            onClick={onVaultOpen}
            className="flex items-center justify-center w-8 h-8 rounded-full hover:bg-[var(--color-bg-card)] dark:hover:bg-[var(--color-dark-card-hover)] text-[var(--color-text-secondary)] dark:text-[var(--color-dark-text-secondary)] hover:text-[var(--color-text-primary)] dark:hover:text-[var(--color-dark-text)] transition-colors"
            aria-label="Open vault"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/>
              <path d="m3.3 7 8.7 5 8.7-5"/>
              <path d="M12 22V12"/>
              <circle cx="12" cy="7" r="1.5" fill="currentColor" stroke="none" />
              <circle cx="6" cy="15" r="1.2" fill="currentColor" stroke="none" />
              <circle cx="9" cy="13" r="1.2" fill="currentColor" stroke="none" />
              <circle cx="14.5" cy="13" r="1.2" fill="currentColor" stroke="none" />
              <circle cx="16.5" cy="14" r="1.2" fill="currentColor" stroke="none" />
              <circle cx="18.5" cy="15" r="1.2" fill="currentColor" stroke="none" />
            </svg>
          </button>
        </div>
      </nav>

      {/* Contact Card Overlay — rendered outside nav for proper z-index */}
      <AnimatePresence>
        {contactOpen && <ContactCard onClose={() => setContactOpen(false)} />}
      </AnimatePresence>
    </>
  );
}
