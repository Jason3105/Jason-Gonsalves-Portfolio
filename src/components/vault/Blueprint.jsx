/* ── Compact Layered Architecture Blueprint ── */

/*
  Layout: 3 horizontal layers stacked vertically, all fitting within the panel.
  UI Layer → Logic Layer → Data Layer, with directional arrows.
*/

const layers = [
  {
    label: 'UI LAYER',
    color: '#3b82f6',
    nodes: [
      { id: 'navbar', label: 'Navbar', desc: 'Navigation + Vault trigger' },
      { id: 'about', label: 'About', desc: 'Profile & bio cards' },
      { id: 'journey', label: 'Journey', desc: 'Timeline + detail sheets' },
      { id: 'work', label: 'Playground', desc: 'Project showcase + live preview' },
      { id: 'ideas', label: 'On My Radar', desc: 'Patent-style idea cards' },
    ],
  },
  {
    label: 'LOGIC LAYER',
    color: '#8b5cf6',
    nodes: [
      { id: 'framer', label: 'Framer Motion', desc: 'Animations & gestures' },
      { id: 'theme', label: 'useSystemTheme', desc: 'Auto light/dark sync' },
      { id: 'vault', label: 'VaultOverlay', desc: 'Glassmorphism panel' },
      { id: 'chess', label: 'Chess Engine', desc: 'Custom Minimax AI & Web Worker' },
      { id: 'state', label: 'React State', desc: 'useState / useRef / useCallback' },
    ],
  },
  {
    label: 'DATA LAYER',
    color: '#10b981',
    nodes: [
      { id: 'content', label: 'content.js', desc: 'Profile, projects, ideas, journey' },
      { id: 'assets', label: 'Public Assets', desc: 'Logos, screenshots, favicons' },
      { id: 'css', label: 'Design Tokens', desc: '5,100+ lines with 5 responsive breakpoints' },
    ],
  },
];

export default function Blueprint() {
  return (
    <div className="vault-bp">
      {/* Title */}
      <div className="vault-bp__header">
        <span className="vault-bp__tag">SYSTEM ARCHITECTURE</span>
        <h3 className="vault-bp__title">Jason3105/portfolio</h3>
        <p className="vault-bp__sub">React 18 · Vite 6 · Framer Motion · Tailwind CSS 4</p>
      </div>

      {/* Architecture Layers */}
      <div className="vault-bp__layers">
        {layers.map((layer, layerIdx) => (
          <div key={layer.label} className="vault-bp__layer">
            {/* Layer label */}
            <div className="vault-bp__layer-label" style={{ borderColor: layer.color }}>
              <span style={{ color: layer.color }}>{layer.label}</span>
            </div>

            {/* Nodes */}
            <div className="vault-bp__nodes">
              {layer.nodes.map((node) => (
                <div
                  key={node.id}
                  className="vault-bp__node"
                  style={{ borderColor: `${layer.color}40`, background: `${layer.color}08` }}
                >
                  <span className="vault-bp__node-name" style={{ color: layer.color }}>
                    {node.label}
                  </span>
                  <span className="vault-bp__node-desc">{node.desc}</span>
                </div>
              ))}
            </div>

            {/* Arrow between layers */}
            {layerIdx < layers.length - 1 && (
              <div className="vault-bp__arrow">
                <svg width="16" height="20" viewBox="0 0 16 20" fill="none">
                  <line x1="8" y1="0" x2="8" y2="14" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 2" />
                  <polyline points="4 11 8 16 12 11" stroke="currentColor" strokeWidth="1.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Stats */}
      <div className="vault-bp__stats">
        {[
          { val: '13', label: 'Components' },
          { val: '1', label: 'Custom Hook' },
          { val: '5.1k', label: 'Lines of CSS' },
          { val: '5', label: 'Data Models' },
          { val: '4', label: 'Live Demos' },
        ].map((s) => (
          <div key={s.label} className="vault-bp__stat">
            <span className="vault-bp__stat-val">{s.val}</span>
            <span className="vault-bp__stat-lbl">{s.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
