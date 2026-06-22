import { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { profile } from '../data/content';

export default function ContactCard({ onClose }) {
  const [copied, setCopied] = useState(false);
  const cardRef = useRef(null);

  const copyEmail = useCallback(() => {
    navigator.clipboard.writeText(profile.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, []);

  // ESC to close
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  // Click outside to close
  useEffect(() => {
    const handleClick = (e) => {
      if (cardRef.current && !cardRef.current.contains(e.target)) {
        onClose();
      }
    };
    // Delay to avoid immediate close from the triggering click
    const timer = setTimeout(() => {
      window.addEventListener('mousedown', handleClick);
    }, 10);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('mousedown', handleClick);
    };
  }, [onClose]);

  const socials = [
    {
      label: 'GitHub',
      href: profile.github,
      color: '#333',
      darkColor: '#f5f5f5',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
        </svg>
      ),
    },
    {
      label: 'LinkedIn',
      href: profile.linkedin,
      color: '#0A66C2',
      darkColor: '#5B9BD5',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
        </svg>
      ),
    },
    profile.kaggle && {
      label: 'Kaggle',
      href: profile.kaggle,
      color: '#20BEFF',
      darkColor: '#20BEFF',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="M18.825 23.859c-.022.092-.117.141-.281.141h-3.139c-.187 0-.351-.082-.492-.248l-5.178-6.009-2.226 2.144v3.874c0 .162-.053.239-.16.239H4.936c-.165 0-.246-.088-.246-.262V.262C4.69.087 4.771 0 4.936 0h2.414c.107 0 .16.082.16.246v14.93l6.516-6.385c.162-.162.33-.244.502-.244h3.222c.163 0 .252.06.264.181.01.115-.027.186-.112.27L10.875 15.82l8.038 7.781c.084.077.121.146.112.25z"/>
        </svg>
      ),
    },
  ].filter(Boolean);

  return (
    <>
      {/* Backdrop */}
      <motion.div
        className="contact-card__backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.15 }}
      />

      {/* Card */}
      <motion.div
        ref={cardRef}
        className="contact-card"
        initial={{ opacity: 0, y: -12, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -12, scale: 0.96 }}
        transition={{ type: 'spring', damping: 26, stiffness: 340, mass: 0.8 }}
      >
        {/* Close Button */}
        <button className="contact-card__close" onClick={onClose} aria-label="Close contact card">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {/* Profile Header */}
        <div className="contact-card__header">
          <div className="contact-card__avatar-ring">
            <img src={profile.avatar || "/profile.png"} alt={profile.fullName} className="contact-card__avatar" />
          </div>
          <div className="contact-card__info">
            <h3 className="contact-card__name">{profile.fullName}</h3>
            <p className="contact-card__role">{profile.role}</p>
            <div className="contact-card__location">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
              <span>{profile.location}</span>
            </div>
          </div>
        </div>

        {/* Status Badge */}
        <div className="contact-card__status">
          <span className="contact-card__status-dot" />
          <span className="contact-card__status-text">Currently Building & Shipping</span>
        </div>

        {/* Divider */}
        <div className="contact-card__divider" />

        {/* Social Links + Copy Email */}
        <div className="contact-card__socials">
          {socials.map((social) => (
            <a
              key={social.label}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              className="contact-card__social-btn"
              aria-label={social.label}
              title={social.label}
            >
              {social.icon}
            </a>
          ))}
          {/* Copy Email Icon */}
          <button
            onClick={copyEmail}
            className="contact-card__social-btn"
            aria-label="Copy email"
            title="Copy email"
            style={{ cursor: 'pointer' }}
          >
            {copied ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
            )}
          </button>

          {/* Download Resume Icon */}
          <a
            href="/Jason_Gonsalves_Resume.pdf"
            download
            className="contact-card__social-btn"
            aria-label="Download resume"
            title="Download Resume"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
          </a>
        </div>
      </motion.div>
    </>
  );
}
