import { motion } from 'framer-motion';
import { profile, skills } from '../data/content';

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.2, 0.8, 0.2, 1] } },
};

const SOCIAL_LINKS = [
  {
    label: 'GitHub',
    href: profile.github,
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
      </svg>
    ),
  },
  {
    label: 'LinkedIn',
    href: profile.linkedin,
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    ),
  },
  {
    label: 'Email',
    href: `mailto:${profile.email}`,
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
        <polyline points="22,6 12,13 2,6" />
      </svg>
    ),
  },
  {
    label: 'Résumé',
    href: '/Jason_Gonsalves_Resume.pdf',
    download: true,
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="7 10 12 15 17 10" />
        <line x1="12" y1="15" x2="12" y2="3" />
      </svg>
    ),
  },
];

export default function AboutColumn() {
  return (
    <section
      className="dash-column shrink-0 flex flex-col gap-0 h-full"
      style={{ width: 'var(--width-column)', minWidth: 'var(--width-column-min)', scrollSnapAlign: 'start' }}
    >
      <motion.div
        className="dash-card flex-1 flex flex-col overflow-hidden"
        variants={container}
        initial="hidden"
        animate="show"
      >
        <h2 className="column-header shrink-0">About Me</h2>

        <div className="flex-1 overflow-y-auto hide-scrollbar flex flex-col">

          {/* ── Portrait + Identity ── */}
          <motion.div variants={item} className="about-hero">
            <div className="about-avatar-wrap">
              <img
                src={profile.avatar || '/profile.png'}
                alt={profile.fullName}
                className="about-avatar-img"
              />
              <span className="about-avatar-status" title="Open to opportunities" />
            </div>
            <div className="about-identity">
              <h1 className="about-name">{profile.fullName}</h1>
              <p className="about-role">{profile.role}</p>
              <div className="about-location">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                <span>{profile.location}</span>
              </div>
            </div>
          </motion.div>

          {/* ── Social Links ── */}
          <motion.div variants={item} className="about-socials">
            {SOCIAL_LINKS.map(({ label, href, icon, download }) => (
              <a
                key={label}
                href={href}
                {...(download ? { download: true } : { target: '_blank', rel: 'noopener noreferrer' })}
                className="about-social-btn"
                aria-label={label}
                title={label}
              >
                {icon}
                <span>{label}</span>
              </a>
            ))}
          </motion.div>

          {/* ── Bio ── */}
          <motion.div variants={item} className="about-bio-block">
            <p className="about-bio-primary">{profile.bio}</p>
            <p className="about-bio-secondary">{profile.secondaryBio}</p>
          </motion.div>

          {/* ── Skills ── */}
          {skills && (
            <motion.div variants={item} className="about-skills-block">
              <p className="about-section-label" style={{ marginBottom: '12px' }}>Skills</p>
              <div className="about-skills-grid">
                {Object.entries(skills).map(([category, techs]) => (
                  <div key={category} className="about-skill-group">
                    <span className="about-skill-category">{category}</span>
                    <div className="about-skill-pills">
                      {techs.map((tech) => (
                        <span key={tech} className="about-skill-pill">{tech}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* ── Education quick facts ── */}
          <motion.div variants={item} className="about-edu-block">
            <p className="about-section-label" style={{ marginBottom: '12px' }}>Education</p>
            <div className="about-edu-card">
              <div className="about-edu-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                  <path d="M6 12v5c3 3 9 3 12 0v-5" />
                </svg>
              </div>
              <div className="about-edu-info">
                <p className="about-edu-institution">{profile.education.institution}</p>
                <p className="about-edu-degree">{profile.education.degree}</p>
                <div className="about-edu-meta">
                  <span>{profile.education.duration}</span>
                  <span className="about-edu-sep">·</span>
                  <span>CGPA {profile.education.cgpa}</span>
                </div>
              </div>
            </div>
          </motion.div>

          <div className="shrink-0 h-4" />
        </div>
      </motion.div>
    </section>
  );
}
