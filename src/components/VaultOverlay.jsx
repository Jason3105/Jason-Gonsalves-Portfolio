import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import SourceCode from './vault/SourceCode';
import Blueprint from './vault/Blueprint';
import ChessGame from './vault/ChessGame';

const sections = [
  { id: 'source', label: 'The Source', component: SourceCode },
  { id: 'blueprint', label: 'The Blueprint', component: Blueprint },
  { id: 'game', label: 'The Game', component: ChessGame },
];

export default function VaultOverlay({ onClose }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  const goTo = useCallback((idx) => {
    if (idx >= 0 && idx < sections.length) setActiveIdx(idx);
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') goTo(activeIdx - 1);
      if (e.key === 'ArrowRight') goTo(activeIdx + 1);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeIdx, onClose, goTo]);

  // Lock body scroll
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  const ActiveComponent = sections[activeIdx].component;

  return (
    <motion.div
      className="vault-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      {/* Backdrop — click to close */}
      <div className="vault-overlay__backdrop" onClick={onClose} />

      {/* Floating Glass Panel */}
      <motion.div
        className="vault-panel"
        initial={{ y: "100vh" }}
        animate={{ y: 0 }}
        exit={{ y: "100vh" }}
        transition={{ type: 'spring', damping: 28, stiffness: 260, mass: 0.9 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header: Tabs + Close */}
        <div className="vault-panel__header">
          
          {/* Desktop Tabs */}
          <div className="vault-panel__tabs vault-panel__tabs--desktop">
            {sections.map((section, idx) => (
              <button
                key={section.id}
                className={`vault-panel__tab ${idx === activeIdx ? 'vault-panel__tab--active' : ''}`}
                onClick={() => goTo(idx)}
              >
                {section.label}
              </button>
            ))}
          </div>

          {/* Mobile Tabs (...) */}
          <div className="vault-panel__tabs-mobile">
            <span className="vault-panel__mobile-active">
              {sections[activeIdx].label}
            </span>
            <div className="vault-dropdown-wrapper">
              <button 
                className="vault-panel__action-btn vault-dropdown-trigger"
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label="More sections"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <circle cx="5" cy="12" r="2" />
                  <circle cx="12" cy="12" r="2" />
                  <circle cx="19" cy="12" r="2" />
                </svg>
              </button>

              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    className="vault-dropdown"
                    initial={{ opacity: 0, y: -5, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -5, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                  >
                    {sections.map((section, idx) => (
                      <button
                        key={section.id}
                        className={`vault-dropdown__item ${idx === activeIdx ? 'vault-dropdown__item--active' : ''}`}
                        onClick={() => {
                          goTo(idx);
                          setMenuOpen(false);
                        }}
                      >
                        {section.label}
                        {idx === activeIdx && (
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        )}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="vault-panel__actions">
            {/* GitHub Link */}
            <a
              href="https://github.com/Jason3105"
              target="_blank"
              rel="noopener noreferrer"
              className="vault-panel__action-btn"
              aria-label="View source on GitHub"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
              </svg>
            </a>

            {/* Close */}
            <button className="vault-panel__action-btn" onClick={onClose} aria-label="Close vault">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="vault-panel__content">
          <ActiveComponent />
        </div>

        {/* Footer Nav: Arrows + Dots */}
        <div className="vault-panel__nav">
          <button
            className="vault-panel__arrow"
            onClick={() => goTo(activeIdx - 1)}
            disabled={activeIdx === 0}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>

          <div className="vault-panel__dots">
            {sections.map((_, idx) => (
              <button
                key={idx}
                className={`vault-panel__dot ${idx === activeIdx ? 'vault-panel__dot--active' : ''}`}
                onClick={() => goTo(idx)}
              />
            ))}
          </div>

          <button
            className="vault-panel__arrow"
            onClick={() => goTo(activeIdx + 1)}
            disabled={activeIdx === sections.length - 1}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
