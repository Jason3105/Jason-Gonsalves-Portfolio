import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { ideas } from '../data/content';

/* ── Patent classification codes per idea ── */
const patentMeta = {
  'SahiPrompt': { serial: 'SK-2026-0001', cls: 'CLS 706.AI', fig: 1 },
  'Agentic AI': { serial: 'SK-2026-0002', cls: 'CLS 706.AG', fig: 2 },
  'CrewAI': { serial: 'SK-2026-0003', cls: 'CLS 706.MA', fig: 3 },
  'Lang Ecosystem': { serial: 'SK-2026-0004', cls: 'CLS 706.LC', fig: 4 },
  'Crypto & Web3': { serial: 'SK-2026-0005', cls: 'CLS 705.CR', fig: 5 },
};

/* ── Phase → status mapping ── */
const phaseStatus = {
  'Ideation': 'PENDING',
  'Exploring': 'IN REVIEW',
  'Learning': 'FILED',
  'Next Up': 'DRAFT',
  'Side Quest': 'PROVISIONAL',
};

/* ── Universal QR / Barcode Strip ── */
const generateTechCode = (seed) => {
  // Simple seeded RNG for deterministic, realistic variation
  const LCG = (s) => () => (2 ** 31 - 1 & (s = Math.imul(48271, s))) / 2 ** 31;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  const random = LCG(Math.abs(hash) || 1);
  
  const bars = [];
  let currentX = 0;
  const maxWidth = 300; // High-res viewbox for dense barcode lines
  
  while (currentX < maxWidth) {
    // True barcode widths (1 to 4 units)
    const width = Math.floor(random() * 4) + 1;
    const gap = Math.floor(random() * 3) + 1; 
    
    if (currentX + width <= maxWidth) {
      bars.push({ x: currentX, width });
    }
    currentX += width + gap;
  }

  const dots = [];
  for (let x = 12; x < 22; x += 2) {
    for (let y = 12; y < 22; y += 2) {
      if (random() > 0.4) {
         dots.push({ x, y, width: 2, height: 2 });
      }
    }
  }
  return { bars, dots };
};

const BottomTechCodeBar = ({ seed }) => {
  const { bars, dots } = generateTechCode(seed || 'default');
  
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      color: 'var(--color-text-tertiary)',
      opacity: 0.5, // slightly more opaque to show density
      marginTop: '4px',
      width: '100%',
    }}>
      {/* QR Code Matrix */}
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" style={{ flexShrink: 0 }}>
        <path d="M3 3h8v8H3zm2 2v4h4V5zM13 3h8v8h-8zm2 2v4h4V5zM3 13h8v8H3zm2 2v4h4v-4z"/>
        {dots.map((dot, i) => (
          <rect key={i} x={dot.x} y={dot.y} width={dot.width} height={dot.height} />
        ))}
      </svg>
      {/* Long Horizontal Barcode */}
      <div style={{ flex: 1, height: '18px', display: 'flex', alignItems: 'center', overflow: 'hidden', paddingRight: '12px' }}>
        <svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 300 24" fill="currentColor">
          {bars.map((bar, i) => (
            <rect key={i} x={bar.x} y="0" width={bar.width} height="24" />
          ))}
        </svg>
      </div>
    </div>
  );
};

function TerminalCard({ idea, index }) {
  const fileSafeTitle = idea.title.toLowerCase().replace(/ /g, '-');
  const phaseMap = {
    'Ideation': 'PENDING',
    'Exploring': 'IN_REVIEW',
    'Learning': 'FILED',
    'Next Up': 'DRAFT',
    'Side Quest': 'PROVISIONAL',
  };
  const phaseStr = phaseMap[idea.phase] || 'ACTIVE';

  return (
    <motion.div
      className="terminal-card radar-card-override"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 + index * 0.07, ease: [0.2, 0.8, 0.2, 1] }}
    >
      {/* Window Controls & Title */}
      <div className="terminal-card__header">
        <div className="terminal-card__controls">
          <span className="terminal-dot terminal-dot--red"></span>
          <span className="terminal-dot terminal-dot--yellow"></span>
          <span className="terminal-dot terminal-dot--green"></span>
        </div>
        <div className="terminal-card__title">
          ~/radar/{fileSafeTitle}.js
        </div>
      </div>

      {/* Code Body */}
      <div className="terminal-card__body">
        <div className="terminal-line">
          <span className="terminal-line-num">1</span>
          <span className="terminal-code"><span className="terminal-comment">/**</span></span>
        </div>
        <div className="terminal-line">
          <span className="terminal-line-num">2</span>
          <span className="terminal-code"><span className="terminal-comment"> * @phase {phaseStr}</span></span>
        </div>
        <div className="terminal-line">
          <span className="terminal-line-num">3</span>
          <span className="terminal-code"><span className="terminal-comment"> */</span></span>
        </div>
        <div className="terminal-line">
          <span className="terminal-line-num">4</span>
          <span className="terminal-code"></span>
        </div>
        <div className="terminal-line">
          <span className="terminal-line-num">5</span>
          <span className="terminal-code">
            <span className="terminal-keyword">const</span> <span className="terminal-var">idea</span> <span className="terminal-operator">=</span> <span className="terminal-bracket">{`{`}</span>
          </span>
        </div>
        <div className="terminal-line">
          <span className="terminal-line-num">6</span>
          <span className="terminal-code">
            &nbsp;&nbsp;<span className="terminal-key">title:</span> <span className="terminal-string">"{idea.title}"</span><span className="terminal-operator">,</span>
          </span>
        </div>
        <div className="terminal-line terminal-line--wrap">
          <span className="terminal-line-num">7</span>
          <span className="terminal-code">
            &nbsp;&nbsp;<span className="terminal-key">desc:</span> <span className="terminal-desc-string">"{idea.description}"</span><span className="terminal-operator">,</span>
          </span>
        </div>
        <div className="terminal-line">
          <span className="terminal-line-num">8</span>
          <span className="terminal-code"><span className="terminal-bracket">{`}`}</span><span className="terminal-operator">;</span></span>
        </div>
      </div>
    </motion.div>
  );
}

const getIdeaIcon = (title) => {
  switch (title) {
    case 'SahiPrompt':
      // Magic Wand
      return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72Z"/><path d="m14 7 3 3"/><path d="M5 6v4"/><path d="M19 14v4"/><path d="M10 2v2"/><path d="M7 8H3"/><path d="M21 16h-4"/><path d="M11 3H9"/></svg>;
    case 'Agentic AI':
      // CPU / Node
      return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="4" width="16" height="16" rx="2" ry="2"></rect><rect x="9" y="9" width="6" height="6"></rect><line x1="9" y1="1" x2="9" y2="4"></line><line x1="15" y1="1" x2="15" y2="4"></line><line x1="9" y1="20" x2="9" y2="23"></line><line x1="15" y1="20" x2="15" y2="23"></line><line x1="20" y1="9" x2="23" y2="9"></line><line x1="20" y1="14" x2="23" y2="14"></line><line x1="1" y1="9" x2="4" y2="9"></line><line x1="1" y1="14" x2="4" y2="14"></line></svg>;
    case 'CrewAI':
      // Stack / Orchestration
      return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 12 12 17 22 12"></polyline><polyline points="2 17 12 22 22 17"></polyline></svg>;
    case 'Lang Ecosystem':
      // Chain / Link
      return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>;
    case 'Crypto & Web3':
      // Hexagon / Node
      return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>;
    default:
      return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>;
  }
};

function HumanCard({ idea, index }) {
  const phaseStr = idea.phase;

  return (
    <motion.div
      className="journey-card group radar-card-override"
      style={{
        marginLeft: 0,
        marginBottom: '2px',
        padding: '12px',
        display: 'flex',
        flexDirection: 'column',
        gap: '14px'
      }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 + index * 0.07, ease: [0.2, 0.8, 0.2, 1] }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        <div className="jc-stub-icon" style={{
          width: 38,
          height: 38,
          fontSize: '18px',
          color: idea.phaseColor || 'var(--color-text-secondary)'
        }}>
          {getIdeaIcon(idea.title)}
        </div>
        <h3 className="journey-card-title" style={{ margin: 0, fontSize: '15px', fontWeight: 700 }}>
          {idea.title}
        </h3>
      </div>

      <p className="journey-card-desc" style={{ marginTop: 0, display: 'block', overflow: 'visible', lineHeight: 1.55, fontSize: '13.5px' }}>
        {idea.description}
      </p>

      <BottomTechCodeBar seed={idea.title} />
    </motion.div>
  );
}

export default function IdeasColumn() {
  const [viewMode, setViewMode] = useState('machine'); // 'human' or 'machine'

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
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <h2 className="column-header shrink-0 mb-4">On My Radar</h2>

        <div className="flex-1 overflow-y-auto hide-scrollbar flex flex-col column-scroll relative">
          <div className="radar-toggle" style={{ marginBottom: '16px', flexShrink: 0 }}>
            <button
              onClick={() => setViewMode('human')}
              className={`radar-toggle-btn ${viewMode === 'human' ? 'active' : ''}`}
            >
              Human
            </button>
            <button
              onClick={() => setViewMode('machine')}
              className={`radar-toggle-btn ${viewMode === 'machine' ? 'active' : ''}`}
            >
              Machine
            </button>
          </div>

          <div className="terminal-card-list">
            {ideas.map((idea, index) => (
              viewMode === 'machine' ?
                <TerminalCard key={idea.title} idea={idea} index={index} /> :
                <HumanCard key={idea.title} idea={idea} index={index} />
            ))}
          </div>


        </div>
      </motion.div>
    </section>
  );
}
