import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion';
import { journey } from '../data/content';
import ImageLightbox from './ImageLightbox';

/* ─────────── Featured Card (RepoChat hero) — Boarding Pass ─────────── */
function FeaturedCard({ item, chapterColor, onSelect, index }) {
  return (
    <motion.div
      className="journey-featured"
      onClick={() => onSelect({ ...item, chapterColor })}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
      style={{ '--featured-color': chapterColor }}
    >
      <div className="journey-featured-dot" style={{ background: chapterColor }} />

      {/* LEFT STUB — startup-colored panel */}
      <div className="jc-stub jc-stub-featured" style={{ background: `${chapterColor}18`, borderColor: `${chapterColor}30` }}>
        {item.logo ? (
          <div className="jc-stub-icon" style={{ border: 'none', background: 'transparent' }}>
            <img src={item.logo} alt={item.subtitle} className="w-6 h-6 object-contain" />
          </div>
        ) : (
          <div
            className="jc-stub-icon"
            style={{
              background: `linear-gradient(135deg, ${chapterColor}, ${chapterColor}aa)`,
              color: '#fff',
              fontWeight: 700,
              fontSize: '15px',
              border: 'none',
              boxShadow: `0 4px 12px ${chapterColor}30`,
            }}
          >
            {item.subtitle.charAt(0)}
          </div>
        )}
        <span className="jc-stub-date" style={{ color: chapterColor }}>{item.date}</span>
      </div>

      {/* RIGHT PANEL — content */}
      <div className="jc-content">
        <div className="flex items-center gap-2" style={{ marginBottom: '6px' }}>
          <span className="journey-label" style={{ background: `${chapterColor}18`, color: chapterColor }}>
            {item.label}
          </span>
        </div>

        <h3 className="journey-card-title">{item.title}</h3>
        <p className="journey-card-subtitle">{item.subtitle}</p>

        <p className="journey-card-desc mt-2">{item.description}</p>

        {item.techStack && (
          <div className="modal-tech-pills">
            {item.techStack.map((tech) => (
              <span key={tech} className="tech-pill" style={{ borderColor: `${chapterColor}30` }}>
                {tech}
              </span>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}

/* ─────────── Regular Card — Boarding Pass Layout ─────────── */
function JourneyCard({ item, chapterColor, onSelect, index }) {
  return (
    <motion.div
      className="journey-card"
      onClick={() => onSelect({ ...item, chapterColor })}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
    >
      <div className="journey-card-dot" style={{ background: chapterColor }} />

      {/* LEFT STUB — colored panel with icon + vertical date */}
      <div className="jc-stub" style={{ background: `${chapterColor}12`, borderColor: `${chapterColor}25` }}>
        {item.logo ? (
          <div className="jc-stub-icon">
            <img src={item.logo} alt={item.subtitle} className="w-5 h-5 object-contain" />
          </div>
        ) : (
          <div
            className="jc-stub-icon"
            style={{
              background: `linear-gradient(135deg, ${chapterColor}, ${chapterColor}cc)`,
              color: '#fff',
              fontWeight: 700,
              fontSize: '13px',
            }}
          >
            {item.subtitle.charAt(0)}
          </div>
        )}
        <span className="jc-stub-date" style={{ color: chapterColor }}>{item.date}</span>
      </div>

      {/* RIGHT PANEL — content */}
      <div className="jc-content">
        <div className="flex items-center gap-2" style={{ marginBottom: '6px' }}>
          <span className="journey-label" style={{ background: `${chapterColor}15`, color: chapterColor }}>
            {item.label}
          </span>
        </div>

        <h3 className="journey-card-title">{item.title}</h3>
        <p className="journey-card-subtitle">{item.subtitle}</p>

        <p className="journey-card-desc mt-2">{item.description}</p>

        {item.techStack && (
          <div className="modal-tech-pills">
            {item.techStack.map((tech) => (
              <span key={tech} className="tech-pill" style={{ borderColor: `${chapterColor}30` }}>
                {tech}
              </span>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}

/* ─────────── Milestone Dot ─────────── */
function MilestoneItem({ item, chapterColor, index }) {
  return (
    <motion.div
      className="journey-milestone"
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.06, duration: 0.3 }}
    >
      <div className="journey-milestone-dot" style={{ background: chapterColor }} />
      <div className="flex flex-col">
        <span className="journey-milestone-text">{item.text}</span>
        <span className="journey-milestone-date">{item.date}</span>
      </div>
    </motion.div>
  );
}

/* ─────────── Git Commit Style Item ─────────── */
function GitCommitItem({ item, chapterColor, onSelect, index }) {
  const isClickable = !!item.modalDetails;
  
  return (
    <motion.div
      className={`git-commit-row ${isClickable ? 'is-clickable' : ''}`}
      onClick={() => isClickable && onSelect({ ...item, chapterColor })}
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.06, duration: 0.3 }}
    >
      <div className="git-node" style={{ borderColor: chapterColor }}>
        <div className="git-node-inner" style={{ background: chapterColor }} />
      </div>
      
      <div className="git-commit-content">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="git-hash" style={{ color: chapterColor }}>{item.hash}</span>
          {item.label && (
            <span className="journey-label" style={{ background: `${chapterColor}15`, color: chapterColor, border: `1px solid ${chapterColor}30` }}>
              {item.label}
            </span>
          )}
        </div>
        
        <h3 className="git-commit-msg">{item.title}</h3>
        
        <div className="flex items-center gap-2 mt-2 opacity-80">
          {item.authors ? (
            <div className="flex items-center shrink-0">
              {item.authors.map((auth, i) => (
                <div key={auth.name} className="w-5 h-5 rounded-full overflow-hidden border border-white dark:border-[#111111] bg-gray-200 dark:bg-gray-800" style={{ marginLeft: i > 0 ? '-8px' : '0', zIndex: item.authors.length - i }}>
                  <img src={auth.logo} alt={auth.name} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          ) : (
            <div className="w-5 h-5 rounded-full overflow-hidden bg-gray-200 dark:bg-gray-800 shrink-0">
              <img src={item.authorLogo || "https://github.com/Jason3105.png?size=40"} alt={item.author || "Jason3105"} className="w-full h-full object-cover" />
            </div>
          )}
          
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 leading-snug">
            <span className="git-author whitespace-nowrap">
              {item.authors 
                ? item.authors.map(a => a.name).join(' & ')
                : (item.author || "Jason3105")}
            </span>
            <span className="git-date whitespace-nowrap">committed on {item.date}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* ─────────── Chapter Divider ─────────── */
function ChapterDivider({ chapter, index }) {
  return (
    <motion.div
      className="journey-chapter"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: index * 0.04, duration: 0.3 }}
    >
      <div className="journey-chapter-icon-node" style={{ color: chapter.chapterColor }}>
        {chapter.chapterIcon}
      </div>
      <span className="journey-chapter-label" style={{ color: chapter.chapterColor }}>
        {chapter.chapterLabel}
      </span>
      <div className="journey-chapter-line" />
    </motion.div>
  );
}

/* ─────────── Detail Sheet ─────────── */
function DetailSheet({ item, onClose, onPrev, onNext, sheetY, onImageClick }) {
  const color = item.chapterColor || '#2563eb';
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const scrollRef = useRef(null);

  useEffect(() => {
    setActiveImageIdx(0);
    // Reset scroll position instantly when switching between cards
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [item]);

  function handleDragEnd(_, info) {
    // Extremely sensitive close on touch:
    // Any slight downward drag (> 10px) or slight downward velocity (> 20) closes it.
    if (info.offset.y > 10 || info.velocity.y > 20) {
      onClose();
    }
    // Otherwise it snaps back
  }

  return (
    <motion.div
      className="sheet-container"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{
        duration: 0.15,
        exit: { duration: 0.6, ease: 'easeOut' },
      }}
    >
      {/* Click-to-close area (the visible top gap) */}
      <div className="sheet-top-gap" onClick={onClose} />

      {/* The actual sheet panel — freely draggable downward */}
      <motion.div
        className="sheet-panel"
        style={{ y: sheetY, willChange: 'transform' }}
        initial={{ y: 1000 }}
        animate={{ y: 0 }}
        exit={{ y: 1000 }}
        transition={{ type: 'spring', damping: 32, stiffness: 180, mass: 1.1 }}
        drag="y"
        dragConstraints={{ top: 0 }}
        dragElastic={{ top: 0.03 }}
        onDragEnd={handleDragEnd}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle — now clickable to close instantly */}
        <div className="sheet-handle-area w-full shrink-0" onClick={onClose} style={{ cursor: 'pointer', padding: '8px 0 8px 0' }}>
          <div className="sheet-handle-pill" />
        </div>

        {/* Scrollable content — production-grade layout */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto hide-scrollbar" style={{ padding: '4px 24px 80px 24px' }}>

          {/* ── HEADER BLOCK ── */}
          <div className="sheet-header-block" style={{ marginBottom: '32px' }}>
            {/* Row 1: Logo + Subtitle + Badge/Date */}
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
              {item.logo ? (
                <div className="sheet-logo-wrap">
                  <img src={item.logo} alt={item.subtitle} className="w-7 h-7 object-contain" />
                </div>
              ) : (
                <div
                  className="sheet-logo-wrap"
                  style={{
                    background: `linear-gradient(135deg, ${color}, ${color}aa)`,
                    color: '#fff',
                    fontWeight: 700,
                    fontSize: '18px',
                    border: 'none',
                  }}
                >
                  {item.subtitle?.charAt(0) || '?'}
                </div>
              )}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', paddingTop: '2px' }}>
                <span className="sheet-subtitle" style={{ fontSize: '15px' }}>{item.subtitle}</span>
                <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                  {item.label && (
                    <span className="journey-label" style={{ background: `${color}15`, color, margin: 0 }}>
                      {item.label}
                    </span>
                  )}
                  <span className="sheet-date" style={{ margin: 0, marginTop: '1px' }}>{item.date}</span>
                </div>
              </div>
            </div>
          </div>

          {/* ── DESCRIPTION ── */}
          {item.description && (
            <div className="sheet-section">
              <p className="sheet-section-label">Overview</p>
              <p className="sheet-desc">{item.description}</p>
            </div>
          )}

          {/* ── WHAT I WORKED ON ── */}
          {item.modalDetails?.length > 0 && (
            <div className="sheet-section">
              <p className="sheet-section-label">What I worked on</p>
              <ul className="sheet-details-list">
                {item.modalDetails.map((detail, idx) => (
                  <li key={idx} className="sheet-detail-item">
                    <span className="sheet-detail-dot" style={{ background: color }} />
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* ── TECH STACK ── */}
          {item.techStack?.length > 0 && (
            <div className="sheet-section">
              <p className="sheet-section-label">Tech Stack</p>
              <div className="modal-tech-pills">
                {item.techStack.map((tech) => (
                  <span key={tech} className="tech-pill" style={{ borderColor: `${color}30` }}>
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* ── LINKS ── */}
          {(item.githubUrl || item.liveUrl) && (
            <div className="sheet-section">
              <p className="sheet-section-label">Links</p>
              <div className="flex flex-wrap gap-2.5">
                {item.githubUrl && (
                  <a href={item.githubUrl} target="_blank" rel="noopener noreferrer" className="modal-link-btn">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                    </svg>
                    GitHub
                  </a>
                )}
                {item.liveUrl && (
                  <a href={item.liveUrl} target="_blank" rel="noopener noreferrer" className="modal-link-btn"
                    style={{ borderColor: `${color}40`, color }}
                  >
                    {item.liveUrl.includes('pypi.org') ? (
                      <>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '4px' }}>
                          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                          <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                          <line x1="12" y1="22.08" x2="12" y2="12" />
                        </svg>
                        PyPI Package
                      </>
                    ) : (
                      <>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '4px' }}>
                          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                          <polyline points="15 3 21 3 21 9"/>
                          <line x1="10" y1="14" x2="21" y2="3"/>
                        </svg>
                        Live Demo
                      </>
                    )}
                  </a>
                )}
              </div>
            </div>
          )}

          {/* ── GALLERY ── */}
          {item.images && item.images.length > 0 && (
            <div className="sheet-section" style={{ marginTop: '24px' }}>
              <p className="sheet-section-label">Gallery</p>
              
              {/* Main Image */}
              <div 
                className="gallery-main mb-2 rounded-xl overflow-hidden border border-black/5 dark:border-white/5 bg-black/5 dark:bg-white/5 flex items-center justify-center cursor-zoom-in"
                onClick={() => onImageClick && onImageClick({ images: item.images, index: activeImageIdx })}
              >
                <img 
                  src={item.images[activeImageIdx]} 
                  alt={`${item.title} preview`} 
                  className="w-full h-auto object-cover"
                  style={{ maxHeight: '280px' }}
                />
              </div>

              {/* Expand hint */}
              <div className="gallery-expand-hint">
                <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>
                </svg>
                <span>Tap image to expand</span>
              </div>

              {/* Thumbnails */}
              {item.images.length > 1 && (
                <>
                  <div className="gallery-thumbnails flex gap-3 overflow-x-auto pb-2" style={{ marginTop: '8px', paddingTop: '4px' }}>
                    {item.images.map((img, idx) => (
                      <button
                        key={idx}
                        onClick={() => setActiveImageIdx(idx)}
                        className={`flex-shrink-0 relative rounded-lg overflow-hidden border-2 transition-all duration-200 outline-none ${
                          idx === activeImageIdx 
                            ? 'border-[color:var(--featured-color)] opacity-100' 
                            : 'border-black/10 dark:border-white/10 opacity-60 hover:opacity-100'
                        }`}
                        style={{ '--featured-color': color, width: '80px', height: '56px' }}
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
                  <div className="flex justify-center gap-1.5" style={{ marginTop: '16px', marginBottom: '8px' }}>
                    {item.images.map((_, i) => (
                      <div 
                        key={i} 
                        className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${
                          i === activeImageIdx ? 'bg-black/60 dark:bg-white/60' : 'bg-black/10 dark:bg-white/10'
                        }`} 
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Floating navigation bar */}
        <div className="sheet-float-nav">
          <button
            className="sheet-nav-btn"
            onClick={onPrev}
            disabled={!onPrev}
            aria-label="Previous item"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <button onClick={onClose} className="sheet-close-x" aria-label="Close">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
          <button
            className="sheet-nav-btn"
            onClick={onNext}
            disabled={!onNext}
            aria-label="Next item"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════
   MAIN COLUMN
   ═══════════════════════════════════════ */
export default function JourneyColumn() {
  const [activeItem, setActiveItem] = useState(null);
  const [lightboxData, setLightboxData] = useState(null);
  let globalIndex = 0;

  // Build flat list of navigable items (only cards with rich detail sheets)
  const allItems = journey.flatMap(ch =>
    ch.items
      .filter(it => !!it.modalDetails)
      .map(it => ({ ...it, chapterColor: ch.chapterColor }))
  );

  // Compute prev/next navigation handlers
  const activeIndex = activeItem ? allItems.findIndex(it => it.id === activeItem.id) : -1;
  const handlePrev = activeIndex > 0 ? () => setActiveItem(allItems[activeIndex - 1]) : null;
  const handleNext = activeIndex < allItems.length - 1 ? () => setActiveItem(allItems[activeIndex + 1]) : null;

  // ── DRAG TO BEND SYNC ──
  // Initialize to 1000 (off-screen) so the card starts unbent
  const sheetY = useMotionValue(1000); 

  const [maxRotate, setMaxRotate] = useState(2);

  // Dynamically adjust the bend angle based on screen height.
  // On very tall screens (like tablets), a 2deg bend pushes the top of the card
  // too far backwards into the 3D space, making it invisible.
  useEffect(() => {
    const updateRotation = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      // Standard desktop landscape monitors get the full 2deg bend.
      // Mobile phones (width < 600) and Tablets/Tall screens (width <= 1024 or height > 950)
      // get a significantly reduced bend to keep the card visible.
      const isStandardDesktop = width > 1024 && height <= 950;
      setMaxRotate(isStandardDesktop ? 2 : 0.4);
    };
    
    updateRotation();
    window.addEventListener('resize', updateRotation);
    return () => window.removeEventListener('resize', updateRotation);
  }, []);

  // Map the sheet's drag position to the main card's properties.
  // We remove all scale/rotation/translation to guarantee 100% consistency.
  // The card simply dims when the sheet opens.
  const brightness = useTransform(sheetY, [0, 1000], [0.5, 1]);
  const filter = useTransform(brightness, v => `brightness(${v})`);

  return (
    <section
      className="dash-column shrink-0 flex flex-col gap-0 h-full relative"
      style={{
        width: 'var(--width-column)',
        minWidth: 'var(--width-column-min)',
        scrollSnapAlign: 'start',
        perspective: '1000px',
        overflow: 'hidden',
      }}
    >
      {/* ── MAIN CARD ──
           Opens "normally" — no shrinking, no bending, no backdrop.
           It simply stays in place and dims. This guarantees it looks
           100% identical on every screen in the world. */}
      <motion.div
        className="dash-card flex-1 flex flex-col overflow-hidden relative"
        style={{
          filter,
          willChange: 'filter',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <h2 className="column-header shrink-0">The Story So Far</h2>

        {/* Scrollable timeline content */}
        <div className="flex-1 overflow-y-auto hide-scrollbar pr-1" style={{ paddingLeft: '3px' }}>
          <div className="relative pb-8">
            <div className="journey-spine" />

            {journey.map((chapter) => (
              <div key={chapter.chapter}>
                <ChapterDivider chapter={chapter} index={globalIndex++} />

                {chapter.items.map((item) => {
                  const idx = globalIndex++;
                  if (item.type === 'featured') {
                    return (
                      <FeaturedCard
                        key={item.id}
                        item={item}
                        chapterColor={chapter.chapterColor}
                        onSelect={setActiveItem}
                        index={idx}
                      />
                    );
                  }
                  if (item.type === 'milestone') {
                    return (
                      <MilestoneItem
                        key={item.id}
                        item={item}
                        chapterColor={chapter.chapterColor}
                        index={idx}
                      />
                    );
                  }
                  if (item.type === 'commit') {
                    return (
                      <GitCommitItem
                        key={item.id}
                        item={item}
                        chapterColor={chapter.chapterColor}
                        onSelect={setActiveItem}
                        index={idx}
                      />
                    );
                  }
                  return (
                    <JourneyCard
                      key={item.id}
                      item={item}
                      chapterColor={chapter.chapterColor}
                      onSelect={setActiveItem}
                      index={idx}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* ── DETAIL SHEET (slides up over the pushed-back card) ── */}
      <AnimatePresence>
        {activeItem && (
          <DetailSheet
            item={activeItem}
            onClose={() => setActiveItem(null)}
            onPrev={handlePrev}
            onNext={handleNext}
            sheetY={sheetY}
            onImageClick={setLightboxData}
          />
        )}
      </AnimatePresence>

      {/* Swipeable Image Lightbox */}
      <ImageLightbox data={lightboxData} onClose={() => setLightboxData(null)} />
    </section>
  );
}
