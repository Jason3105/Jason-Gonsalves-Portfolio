import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { projects } from '../data/content';
import ImageLightbox from './ImageLightbox';

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.12, delayChildren: 0.3 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.2, 0.8, 0.2, 1] } },
};

/* ─── Project Card — Showcase Panel ─── */
function ProjectCard({ project, onLaunch, onImageClick }) {
  const [activeIdx, setActiveIdx] = useState(0);

  // Filter out the terminal snippet image ONLY for ripenet
  let images = project.images || [];
  if (project.id === 'ripenet') {
    images = images.filter((img) => !img.includes('4.png'));
  }

  return (
    <motion.div
      variants={itemVariants}
      className="playground-card flex flex-col"
      style={{ padding: '12px', overflow: 'visible' }}
    >
      {/* ── Brand Strip: Logo + App Name ── */}
      <div className="showcase-brand">
        <div className="showcase-logo">
          {project.logo ? (
            <img src={project.logo} alt={project.name} />
          ) : (
            <span
              className="showcase-logo-fallback"
              style={{ background: project.gradient }}
            >
              {project.name[0]}
            </span>
          )}
        </div>
        <span className="showcase-name">{project.name}</span>
      </div>

      {/* ── Gallery: Main Image + Thumbnails + Dots ── */}
      {images.length > 0 && (
        <div style={{ margin: '0 -4px' }}>
          {/* Main Image */}
          <div
            className="rounded-xl overflow-hidden border border-black/5 dark:border-white/5 bg-black/3 dark:bg-white/3 flex items-center justify-center cursor-zoom-in group relative"
            onClick={() => onImageClick && onImageClick({ images, index: activeIdx })}
          >
            <img
              src={images[activeIdx]}
              alt={`${project.name} preview`}
              className="w-full h-auto object-cover"
            />
          </div>

          {/* Expand hint */}
          <div className="gallery-expand-hint">
            <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
            </svg>
            <span>Tap image to expand</span>
          </div>

          {/* Thumbnails */}
          {images.length > 1 && (
            /* Thumbnails + Dots wrapped with side padding */
            <>
              <div className="gallery-thumbnails flex gap-3 overflow-x-auto pb-2" style={{ marginTop: '12px', paddingLeft: '4px', paddingRight: '4px' }}>
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveIdx(idx)}
                    className={`flex-shrink-0 relative rounded-lg overflow-hidden border-2 transition-all duration-200 outline-none ${idx === activeIdx
                      ? 'opacity-100'
                      : 'border-black/10 dark:border-white/10 opacity-60 hover:opacity-100'
                      }`}
                    style={{
                      borderColor: idx === activeIdx ? project.color : undefined,
                      width: '80px',
                      height: '56px',
                    }}
                  >
                    <img
                      src={img}
                      alt={`Thumbnail ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>

              {/* Dot Indicators */}
              <div className="flex justify-center gap-1.5" style={{ marginTop: '14px', marginBottom: '6px' }}>
                {images.map((_, i) => (
                  <div
                    key={i}
                    className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${i === activeIdx ? 'bg-black/60 dark:bg-white/60' : 'bg-black/10 dark:bg-white/10'
                      }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* ── Tagline ── */}
      <p className="showcase-tagline" style={{ marginTop: '16px', marginBottom: '10px' }}>{project.tagline}</p>

      {/* ── Tech Stack Pills ── */}
      {project.techStack && project.techStack.length > 0 && (
        <div className="flex flex-wrap justify-center gap-1.5 px-1" style={{ marginBottom: '18px' }}>
          {project.techStack.map((tech) => (
            <span
              key={tech}
              className="tech-pill text-[var(--color-text-secondary)] dark:text-[var(--color-dark-text-secondary)]"
              style={{ borderColor: `${project.color}40` }}
            >
              {tech}
            </span>
          ))}
        </div>
      )}

      {/* ── Unified Production Action Bar ── */}
      <div className="flex items-center gap-2 mt-4">
        {project.portals ? (
          project.portals.map((portal) => (
            <a
              key={portal.url}
              href={portal.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="showcase-pill flex-1 text-center justify-center !bg-[var(--color-text-primary)] dark:!bg-[var(--color-dark-text)] !text-[var(--color-bg)] dark:!text-[var(--color-dark-bg)] !border-transparent hover:-translate-y-[1px] hover:shadow-md transition-all duration-300"
              style={{ marginTop: 0, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                <polyline points="15 3 21 3 21 9"></polyline>
                <line x1="10" y1="14" x2="21" y2="3"></line>
              </svg>
              <span>{portal.label}</span>
            </a>
          ))
        ) : (
          <>
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="w-10 h-10 flex-shrink-0 flex items-center justify-center rounded-full border border-[var(--color-border)] dark:border-[var(--color-dark-border)] text-[var(--color-text-primary)] dark:text-[var(--color-dark-text)] hover:bg-black/5 dark:hover:bg-white/10 transition-colors duration-200"
                aria-label="Open in new tab"
                title="Open in new tab"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                  <polyline points="15 3 21 3 21 9"></polyline>
                  <line x1="10" y1="14" x2="21" y2="3"></line>
                </svg>
              </a>
            )}

            <button
              onClick={(e) => {
                e.stopPropagation();
                if (project.noEmbed) {
                  window.open(project.liveUrl, '_blank', 'noopener,noreferrer');
                } else {
                  onLaunch(project);
                }
              }}
              className="showcase-pill group relative flex-1 !bg-[var(--color-text-primary)] dark:!bg-[var(--color-dark-text)] !text-[var(--color-bg)] dark:!text-[var(--color-dark-bg)] !border-transparent hover:-translate-y-[1px] hover:shadow-md transition-all duration-300"
              style={{ marginTop: 0 }}
            >
              <div className="relative flex items-center justify-center w-3 h-3">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" className="absolute transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:rotate-180 group-hover:scale-0">
                  <polygon points="5 3 19 12 5 21 5 3" />
                </svg>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" className="absolute -rotate-180 scale-0 transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:rotate-0 group-hover:scale-100">
                  <polygon points="5 3 19 12 5 21 5 3" />
                </svg>
              </div>
              <span>Play Live</span>
            </button>
          </>
        )}

        {project.githubUrl && (
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="w-10 h-10 flex-shrink-0 flex items-center justify-center rounded-full border border-[var(--color-border)] dark:border-[var(--color-dark-border)] text-[var(--color-text-primary)] dark:text-[var(--color-dark-text)] hover:bg-black/5 dark:hover:bg-white/10 transition-colors duration-200"
            aria-label="View Source on GitHub"
            title="View Source"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
            </svg>
          </a>
        )}
      </div>
    </motion.div>
  );
}

/* ─── Live Preview Sheet ─── */
function LivePreviewSheet({ project, onClose }) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [iframeTheme, setIframeTheme] = useState('dark');
  const [dynamicColor, setDynamicColor] = useState(null);

  useEffect(() => {
    if (!project) return;
    setDynamicColor(null); // Reset when project changes
    const handleMessage = (event) => {
      try {
        const expectedOrigin = new URL(project.liveUrl).origin;
        if (event.origin === expectedOrigin && event.data) {
          if (event.data.type === 'THEME_CHANGE') {
            setIframeTheme(event.data.theme); // 'light' or 'dark'
          }
          if (event.data.type === 'SYNC_BG_COLOR' && event.data.color) {
            setDynamicColor(event.data.color); // Let the app dictate the exact hex!
          }
        }
      } catch (e) {
        // Ignore parsing errors for invalid origins
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [project]);

  if (!project) return null;

  // Resolve color: Dynamic (if app sends it) -> Object mapping (light/dark) -> Static string -> Transparent fallback
  const fallbackNavBg = typeof project.navBg === 'object' && project.navBg !== null
    ? project.navBg[iframeTheme] || 'transparent'
    : project.navBg || 'transparent';

  const currentNavBg = (project.id === 'quillon') ? fallbackNavBg : (dynamicColor || fallbackNavBg);

  function handleDragEnd(_, info) {
    if (info.offset.y > 10 || info.velocity.y > 20) {
      onClose();
    }
  }

  return (
    <motion.div
      className="sheet-container"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15, exit: { duration: 0.6, ease: 'easeOut' } }}
      style={{ zIndex: 100 }}
    >
      <div className="sheet-top-gap" onClick={onClose} />

      <motion.div
        className="sheet-panel flex flex-col"
        initial={{ y: 1000 }}
        animate={{ y: 0 }}
        exit={{ y: 1000 }}
        transition={{ type: 'spring', damping: 32, stiffness: 180, mass: 1.1 }}
        drag="y"
        dragConstraints={{ top: 0 }}
        dragElastic={{ top: 0.03 }}
        onDragEnd={handleDragEnd}
        onClick={(e) => e.stopPropagation()}
        style={{ border: 'none', background: currentNavBg }}
      >
        {/* Dedicated Handle Bar - Adapts to app background */}
        <div
          className="sheet-handle-area w-full shrink-0 transition-colors duration-500"
          onClick={onClose}
          style={{
            cursor: 'pointer',
            padding: '8px 0 8px 0',
            background: currentNavBg
          }}
        >
          <div className="sheet-handle-pill" />
        </div>

        <div className="flex-1 flex flex-col h-full w-full relative z-0">
          {/* Iframe Container */}
          <div className="flex-1 overflow-hidden relative">
            <div className="absolute inset-0 flex items-center justify-center text-[var(--color-text-tertiary)] text-[13px] font-medium" style={{ zIndex: 0 }}>
              Loading preview...
            </div>
            <iframe
              src={project.liveUrl}
              onLoad={() => setIsLoaded(true)}
              className={`w-full h-full border-none transition-opacity duration-500 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
              style={{
                position: 'relative',
                zIndex: 1,
                backgroundColor: currentNavBg,
                colorScheme: (currentNavBg === '#ffffff' || currentNavBg === '#f4f4f5' || iframeTheme === 'light') ? 'light' : 'dark'
              }}
              title={`${project.name} live preview`}
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            />
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ─── Main Work Column ─── */
export default function WorkColumn() {
  const [activeProject, setActiveProject] = useState(null);
  const [lightboxData, setLightboxData] = useState(null);
  const brightness = activeProject || lightboxData ? 0.5 : 1;

  return (
    <section
      className="dash-column shrink-0 flex flex-col gap-0 h-full relative"
      style={{
        width: 'var(--width-column)',
        minWidth: 'var(--width-column-min)',
        scrollSnapAlign: 'start',
        overflow: 'hidden',
      }}
    >
      <motion.div
        className="dash-card flex flex-col gap-0 flex-1 overflow-hidden"
        variants={container}
        initial="hidden"
        animate="show"
        style={{
          filter: `brightness(${brightness})`,
          willChange: 'filter',
          transition: 'filter 0.4s ease',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <h2 className="column-header shrink-0">Playground</h2>

        <div className="flex-1 overflow-y-auto hide-scrollbar flex flex-col pt-2 gap-5 pb-4">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onLaunch={setActiveProject}
              onImageClick={setLightboxData}
            />
          ))}
        </div>
      </motion.div>

      {/* Live Preview Sheet */}
      <AnimatePresence>
        {activeProject && (
          <LivePreviewSheet
            project={activeProject}
            onClose={() => setActiveProject(null)}
          />
        )}
      </AnimatePresence>

      {/* Swipeable Image Lightbox */}
      <ImageLightbox data={lightboxData} onClose={() => setLightboxData(null)} />
    </section>
  );
}
