import { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import AnimatedLogo from './AnimatedLogo';
import ContactCard from './ContactCard';
import { profile } from '../data/content';

function useThemeToggle() {
  const [dark, setDark] = useState(() =>
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
  );

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setDark(document.documentElement.classList.contains('dark'));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  function toggle() {
    document.documentElement.classList.toggle('dark');
    setDark((prev) => !prev);
  }

  return { dark, toggle };
}

export default function Navbar({ onPrev, onNext, onVaultOpen }) {
  const [contactOpen, setContactOpen] = useState(false);
  const { dark, toggle } = useThemeToggle();

  return (
    <>
      <nav
        className="shrink-0 flex items-center justify-between h-[var(--height-nav)] transition-colors duration-300"
        style={{ paddingLeft: 'var(--spacing-layout-x)', paddingRight: 'var(--spacing-layout-x)' }}
      >
        {/* Logo + Name */}
        <div className="flex items-center gap-2">
          <AnimatedLogo />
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

          {/* Prev */}
          <button
            onClick={onPrev}
            className="hidden lg:flex items-center justify-center w-8 h-8 rounded-full hover:bg-[var(--color-bg-card)] dark:hover:bg-[var(--color-dark-card-hover)] text-[var(--color-text-secondary)] dark:text-[var(--color-dark-text-secondary)] hover:text-[var(--color-text-primary)] dark:hover:text-[var(--color-dark-text)] transition-colors"
            aria-label="Previous column"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>

          <div className="hidden lg:block w-[1px] h-4 bg-[var(--color-border)] dark:bg-[var(--color-dark-border)] mx-1" />

          {/* Next */}
          <button
            onClick={onNext}
            className="hidden lg:flex items-center justify-center w-8 h-8 rounded-full hover:bg-[var(--color-bg-card)] dark:hover:bg-[var(--color-dark-card-hover)] text-[var(--color-text-secondary)] dark:text-[var(--color-dark-text-secondary)] hover:text-[var(--color-text-primary)] dark:hover:text-[var(--color-dark-text)] transition-colors"
            aria-label="Next column"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>

          <div className="hidden lg:block w-[1px] h-4 bg-[var(--color-border)] dark:bg-[var(--color-dark-border)] mx-1" />

          {/* Theme Toggle */}
          <button
            onClick={toggle}
            className="flex items-center justify-center w-8 h-8 rounded-full hover:bg-[var(--color-bg-card)] dark:hover:bg-[var(--color-dark-card-hover)] text-[var(--color-text-secondary)] dark:text-[var(--color-dark-text-secondary)] hover:text-[var(--color-text-primary)] dark:hover:text-[var(--color-dark-text)] transition-colors"
            aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={dark ? 'Light mode' : 'Dark mode'}
          >
            {dark ? (
              /* Sun */
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="5" />
                <line x1="12" y1="1" x2="12" y2="3" />
                <line x1="12" y1="21" x2="12" y2="23" />
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                <line x1="1" y1="12" x2="3" y2="12" />
                <line x1="21" y1="12" x2="23" y2="12" />
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
              </svg>
            ) : (
              /* Moon */
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </button>

          <div className="w-[1px] h-4 bg-[var(--color-border)] dark:bg-[var(--color-dark-border)] mx-1" />

          {/* Vault */}
          <button
            onClick={onVaultOpen}
            className="flex items-center justify-center w-8 h-8 rounded-full hover:bg-[var(--color-bg-card)] dark:hover:bg-[var(--color-dark-card-hover)] text-[var(--color-text-secondary)] dark:text-[var(--color-dark-text-secondary)] hover:text-[var(--color-text-primary)] dark:hover:text-[var(--color-dark-text)] transition-colors"
            aria-label="Open vault"
            title="Vault"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {contactOpen && <ContactCard onClose={() => setContactOpen(false)} />}
      </AnimatePresence>
    </>
  );
}
