import { useState, useMemo, useEffect, useRef } from 'react';
import { rawModules } from '../../data/sourceData';

/* ── Minimal JSX/CSS Syntax Highlighter ── */
function highlightCode(code, lang) {
  let escaped = code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  if (lang === 'css') {
    escaped = escaped.replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="hl-comment">$1</span>');
    escaped = escaped.replace(/^(\s*)([\w-]+)(\s*:)/gm, '$1<span class="hl-property">$2</span>$3');
    escaped = escaped.replace(/^([^{}\n:]+)(\s*\{)/gm, '<span class="hl-selector">$1</span>$2');
    return escaped;
  }

  if (lang === 'json') {
    escaped = escaped.replace(/(&quot;.*?&quot;)\s*:/g, '<span class="hl-property">$1</span>:');
    escaped = escaped.replace(/:\s*(&quot;.*?&quot;)/g, ': <span class="hl-string">$1</span>');
    escaped = escaped.replace(/\b(\d+)\b/g, '<span class="hl-number">$1</span>');
    return escaped;
  }

  if (lang === 'html' || lang === 'md') {
    escaped = escaped.replace(/(&lt;\/?)([\w.-]+)/g, '$1<span class="hl-tag">$2</span>');
    escaped = escaped.replace(/\s([\w-]+)(=)/g, ' <span class="hl-attr">$1</span>$2');
    return escaped;
  }

  // JS/JSX
  escaped = escaped.replace(/(&#39;[^&#]*?&#39;|&quot;[^&]*?&quot;|`[^`]*?`)/g, '<span class="hl-string">$1</span>');
  escaped = escaped.replace(/(\/\/.*$)/gm, '<span class="hl-comment">$1</span>');
  escaped = escaped.replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="hl-comment">$1</span>');
  const kw = /\b(import|export|default|from|const|let|var|function|return|if|else|new|class|this|typeof|null|undefined|true|false|async|await|try|catch|for|while|of|in)\b/g;
  escaped = escaped.replace(kw, '<span class="hl-keyword">$1</span>');
  escaped = escaped.replace(/(&lt;\/?)([\w.]+)/g, '$1<span class="hl-tag">$2</span>');
  escaped = escaped.replace(/\s([\w-]+)(=)/g, ' <span class="hl-attr">$1</span>$2');
  escaped = escaped.replace(/\b(\d+\.?\d*)\b/g, '<span class="hl-number">$1</span>');
  escaped = escaped.replace(/(=&gt;)/g, '<span class="hl-keyword">$1</span>');

  return escaped;
}

/* ── File icon ── */
function FileIcon({ isFolder, isOpen }) {
  if (isFolder) {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
        {isOpen ? (
          <><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" /><line x1="9" y1="14" x2="15" y2="14" /></>
        ) : (
          <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
        )}
      </svg>
    );
  }
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
    </svg>
  );
}

/* ── Full project source files (STATIC FROM DATA) ── */

function buildLiveFileTree(modules) {
  const root = { name: 'portfolio', isFolder: true, children: [] };

  Object.keys(modules).forEach(filepath => {
    // Strip leading "/" to start tree correctly (e.g. "package.json" or "src/App.jsx")
    const pathParts = filepath.replace(/^\//, '').split('/');
    let currentLevel = root.children;

    pathParts.forEach((part, index) => {
      const isFile = index === pathParts.length - 1;
      let existingNode = currentLevel.find(n => n.name === part);

      if (!existingNode) {
        existingNode = {
          name: part,
          isFolder: !isFile,
        };
        if (isFile) {
          const ext = part.split('.').pop();
          existingNode.lang = ext;
          existingNode.code = modules[filepath].code;
          existingNode.isTruncated = modules[filepath].isTruncated;
        } else {
          existingNode.children = [];
        }
        currentLevel.push(existingNode);
      }

      if (!isFile) {
        currentLevel = existingNode.children;
      }
    });
  });

  // Sort folders first, then files alphabetically
  const sortTree = (nodes) => {
    nodes.sort((a, b) => {
      if (a.isFolder === b.isFolder) return a.name.localeCompare(b.name);
      return a.isFolder ? -1 : 1;
    });
    nodes.forEach(n => {
      if (n.children) sortTree(n.children);
    });
  };
  sortTree(root.children);

  return [root];
}

const sourceFiles = buildLiveFileTree(rawModules);

/* ── Flatten tree ── */
function flattenTree(nodes, depth = 0, parentPath = '') {
  let result = [];
  for (const node of nodes) {
    const path = parentPath ? `${parentPath}/${node.name}` : node.name;
    result.push({ ...node, depth, path });
    if (node.isFolder && node.children) {
      result = result.concat(flattenTree(node.children, depth + 1, path));
    }
  }
  return result;
}

const flatFiles = flattenTree(sourceFiles);

export default function SourceCode() {
  const [activeFile, setActiveFile] = useState('portfolio/src/App.jsx');
  const [mobileView, setMobileView] = useState('tree'); // 'tree' | 'code'
  const [expandedFolders, setExpandedFolders] = useState(
    new Set(flatFiles.filter((f) => f.isFolder).map((f) => f.path))
  );

  const codeBodyRef = useRef(null);

  useEffect(() => {
    if (codeBodyRef.current) {
      codeBodyRef.current.scrollTop = 0;
    }
  }, [activeFile]);


  const toggleFolder = (path) => {
    setExpandedFolders((prev) => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  };

  const visibleItems = flatFiles.filter((item) => {
    if (item.depth === 0) return true;
    const parentPath = item.path.substring(0, item.path.lastIndexOf('/'));
    return expandedFolders.has(parentPath);
  });

  const selected = flatFiles.find((f) => f.path === activeFile && !f.isFolder && !f.isAsset);
  
  const isTruncated = selected ? selected.isTruncated : false;

  const codeLines = useMemo(() => {
    let lines = selected ? selected.code.split('\n') : [];
    if (isTruncated) {
      lines = lines.concat(['', '', '']);
    }
    return lines;
  }, [selected, isTruncated]);

  const highlighted = useMemo(() => {
    let hl = selected ? highlightCode(selected.code, selected.lang) : '';
    if (isTruncated) {
      const isHtml = selected.lang === 'html' || selected.lang === 'md';
      const cStart = isHtml ? '<!--' : '/*';
      const cEnd = isHtml ? '-->' : '*/';
      hl += `\n\n<span class="hl-comment">${cStart} ... (Code truncated for performance) ... ${cEnd}</span>\n<span class="hl-comment">${cStart} To view the full source code, click the GitHub icon in the top right corner. ${cEnd}</span>`;
    }
    return hl;
  }, [selected, isTruncated]);

  return (
    <div className={`vault-source vault-source--mobile-${mobileView}`}>
      {/* File Tree */}
      <div className="vault-source__tree">
        <div className="vault-source__tree-header">EXPLORER</div>
        <div className="vault-source__tree-list">
          {visibleItems.map((item) => (
            <button
              key={item.path}
              className={`vault-source__tree-item ${!item.isFolder && !item.isAsset && item.path === activeFile ? 'vault-source__tree-item--active' : ''
                } ${item.isAsset ? 'vault-source__tree-item--asset' : ''}`}
              style={{ paddingLeft: `${10 + item.depth * 14}px` }}
              onClick={() => {
                if (item.isFolder) toggleFolder(item.path);
                else if (!item.isAsset) {
                  setActiveFile(item.path);
                  setMobileView('code');
                }
              }}
            >
              <FileIcon isFolder={item.isFolder} isOpen={expandedFolders.has(item.path)} />
              <span className="vault-source__tree-name">{item.name}{item.isFolder ? '/' : ''}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Code Panel */}
      <div className="vault-source__code">
        <div className="vault-source__code-header">
          <button className="vault-source__back-btn" onClick={() => setMobileView('tree')}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            Back
          </button>
          <span className="vault-source__code-filename">{selected?.name || 'Select a file'}</span>
          <span className="vault-source__code-lang">{selected?.lang?.toUpperCase() || ''}</span>
        </div>
        <div className="vault-source__code-body" ref={codeBodyRef}>
          {selected ? (
            <>
              <pre className="vault-source__pre">
                <code>
                  {codeLines.map((_, i) => (
                  <span key={i} className="vault-source__line-num">{i + 1}</span>
                ))}
              </code>
              <code
                className="vault-source__code-content"
                dangerouslySetInnerHTML={{ __html: highlighted }}
              />
              </pre>
            </>
          ) : (
            <div className="vault-source__empty">
              <p>Select a file from the explorer to view its source code.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
