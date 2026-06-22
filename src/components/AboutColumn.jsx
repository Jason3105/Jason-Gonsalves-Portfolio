import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { profile, aboutSections } from '../data/content';

const container = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.06, delayChildren: 0.1 },
  },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.2, 0.8, 0.2, 1] } },
};

export default function AboutColumn() {
  return (
    <section
      className="dash-column shrink-0 flex flex-col gap-0 h-full"
      style={{
        width: 'var(--width-column)',
        minWidth: 'var(--width-column-min)',
        scrollSnapAlign: 'start',
      }}
    >
      <motion.div
        className="dash-card flex-1 flex flex-col overflow-hidden"
        variants={container}
        initial="hidden"
        animate="show"
      >
        <h2 className="column-header shrink-0">About Me</h2>

        <div className="flex-1 overflow-y-auto hide-scrollbar flex flex-col pt-2">
          {/* Portrait */}
          <motion.div
            variants={item}
            className="shrink-0 mb-6 flex justify-center"
          >
            <div className="w-44 h-44 rounded-full overflow-hidden border-2 border-[var(--color-border)] dark:border-[var(--color-dark-border)]">
              <img
                src={profile.avatar || "/profile.png"}
                alt={profile.fullName}
                className="w-full h-full object-cover"
              />
            </div>
          </motion.div>

          {/* Bio */}
          <motion.p
            variants={item}
            className="text-[clamp(15px,5vw,17px)] leading-[1.5] font-medium text-[var(--color-text-primary)] dark:text-[var(--color-dark-text)]"
            style={{ marginTop: '24px', marginBottom: '16px' }}
          >
            {profile.bio}
          </motion.p>

          <motion.p
            variants={item}
            className="text-[clamp(13px,4vw,14px)] leading-[1.6] text-[var(--color-text-secondary)] dark:text-[var(--color-dark-text-secondary)]"
            style={{ marginBottom: '24px' }}
          >
            {profile.secondaryBio}
          </motion.p>

          {/* Social Links */}
          <motion.div variants={item} className="flex items-center gap-2" style={{ marginBottom: '8px' }}>
            {/* GitHub */}
            <a
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 flex items-center justify-center rounded-full border border-[var(--color-border)] dark:border-[var(--color-dark-border)] text-[var(--color-text-primary)] dark:text-[var(--color-dark-text)] hover:bg-[var(--color-bg-secondary)] dark:hover:bg-[var(--color-dark-secondary)] transition-colors duration-200"
              aria-label="GitHub"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
              </svg>
            </a>

            {/* LinkedIn */}
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 flex items-center justify-center rounded-full border border-[var(--color-border)] dark:border-[var(--color-dark-border)] text-[var(--color-text-primary)] dark:text-[var(--color-dark-text)] hover:bg-[var(--color-bg-secondary)] dark:hover:bg-[var(--color-dark-secondary)] transition-colors duration-200"
              aria-label="LinkedIn"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
            </a>


            {/* Email */}
            <a
              href={`mailto:${profile.email}`}
              className="w-10 h-10 flex items-center justify-center rounded-full border border-[var(--color-border)] dark:border-[var(--color-dark-border)] text-[var(--color-text-primary)] dark:text-[var(--color-dark-text)] hover:bg-[var(--color-bg-secondary)] dark:hover:bg-[var(--color-dark-secondary)] transition-colors duration-200"
              aria-label="Email"
              title="Email me"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                <polyline points="22,6 12,13 2,6"></polyline>
              </svg>
            </a>

            {/* Download Resume */}
            <a
              href="/Jason_Gonsalves_Resume.pdf"
              download
              className="w-10 h-10 flex items-center justify-center rounded-full border border-[var(--color-border)] dark:border-[var(--color-dark-border)] text-[var(--color-text-primary)] dark:text-[var(--color-dark-text)] hover:bg-[var(--color-bg-secondary)] dark:hover:bg-[var(--color-dark-secondary)] transition-colors duration-200"
              aria-label="Download Resume"
              title="Download Resume"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
            </a>
          </motion.div>

          {/* Labeled Sections */}
          {aboutSections.map((section) => (
            <motion.div
              key={section.label}
              variants={item}
              style={{ marginTop: '32px' }}
            >
              <p className="about-section-label" style={{ marginBottom: '8px' }}>
                {section.label}
              </p>
              {section.label === 'Education' ? (
                <div className="flex gap-3 items-start mt-2">
                  <div className="w-12 h-12 rounded bg-[var(--color-bg-secondary)] dark:bg-[var(--color-dark-secondary)] flex items-center justify-center shrink-0 overflow-hidden border border-[var(--color-border)] dark:border-[var(--color-dark-border)] text-[var(--color-text-secondary)] dark:text-[var(--color-dark-text-secondary)]">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                      <path d="M6 12v5c3 3 9 3 12 0v-5" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="text-[clamp(14px,4.5vw,15px)] font-semibold text-[var(--color-text-primary)] dark:text-[var(--color-dark-text)] leading-snug">{profile.education.institution}</h4>
                    <p className="text-[clamp(13px,4vw,14px)] text-[var(--color-text-secondary)] dark:text-[var(--color-dark-text-secondary)] leading-snug mt-0.5">{profile.education.degree}</p>
                    <p className="text-[clamp(12px,3.5vw,13px)] text-[var(--color-text-tertiary)] dark:text-[var(--color-dark-text-tertiary)] mt-0.5">{profile.education.duration}</p>
                  </div>
                </div>
              ) : (
                <p className="text-[clamp(14px,4.5vw,15px)] leading-[1.55] font-medium text-[var(--color-text-primary)] dark:text-[var(--color-dark-text)]">
                  {section.content}
                </p>
              )}
            </motion.div>
          ))}

          {/* Bottom spacer */}
          <div className="shrink-0 h-4" />
        </div>
      </motion.div>
    </section>
  );
}
