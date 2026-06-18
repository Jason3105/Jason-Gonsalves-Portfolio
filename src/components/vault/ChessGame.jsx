import { useState, useCallback, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  createInitialState, applyMove, getMovesForSquare,
  getGameStatus, getCapturedPieces, getMaterialAdvantage,
  pieceSymbol,
  PAWN, KNIGHT, BISHOP, ROOK, QUEEN, KING, WHITE, BLACK,
} from './chessEngine.js';
import { getThinkTime } from './chessAI.js';

// ═══════════════════════════════════════════
// BOARD COLOUR THEMES
// ═══════════════════════════════════════════
const BOARD_THEMES = [
  { id: 'classic',  label: 'Classic',  light: '#f0d9b5', dark: '#b58863' },
  { id: 'green',    label: 'Green',    light: '#eeeed2', dark: '#769656' },
  { id: 'blue',     label: 'Blue',     light: '#dee3e6', dark: '#8ca2ad' },
  { id: 'purple',   label: 'Purple',   light: '#e8d5f5', dark: '#9b59b6' },
  { id: 'coral',    label: 'Coral',    light: '#f5deb3', dark: '#cd5c5c' },
  { id: 'midnight', label: 'Midnight', light: '#b0b7c3', dark: '#3a4054' },
];

// ═══════════════════════════════════════════
// CHESS GAME COMPONENT
// ═══════════════════════════════════════════
export default function ChessGame() {
  // ── State ──
  const [stateHistory, setStateHistory] = useState([createInitialState()]);
  const [selected, setSelected] = useState(null);        // [row, col] of selected piece
  const [legalMoves, setLegalMoves] = useState([]);       // legal moves for selected piece
  const [aiThinking, setAiThinking] = useState(false);
  const [difficulty, setDifficulty] = useState('medium');
  const [showDiffMenu, setShowDiffMenu] = useState(false);
  const [pendingPromotion, setPendingPromotion] = useState(null); // { from, to }
  const [lastMove, setLastMove] = useState(null);         // { from, to }
  const [aiPersonality, setAiPersonality] = useState('');
  const [gameOverMsg, setGameOverMsg] = useState('');
  const [boardThemeId, setBoardThemeId] = useState('classic');
  const [animatingMove, setAnimatingMove] = useState(null); // { from, to, piece }
  const boardTheme = BOARD_THEMES.find(t => t.id === boardThemeId) || BOARD_THEMES[0];
  const diffMenuRef = useRef(null);
  const aiTimeoutRef = useRef(null);
  const animTimeoutRef = useRef(null);

  const ANIM_DURATION = 350; // ms — matches CSS transition

  // Helper: animate a piece sliding, then apply state
  const applyMoveWithAnimation = useCallback((move, currentState, currentHistory, onComplete) => {
    const piece = currentState.board[move.from[0]][move.from[1]];
    setAnimatingMove({ from: move.from, to: move.to, piece });

    // Force a frame so the piece renders at `from` before transitioning
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setAnimatingMove(prev => prev ? { ...prev, started: true } : null);
      });
    });

    animTimeoutRef.current = setTimeout(() => {
      setAnimatingMove(null);
      const newState = applyMove(currentState, move);
      const newHistory = [...currentHistory, newState];
      setStateHistory(newHistory);
      setLastMove({ from: move.from, to: move.to });
      if (onComplete) onComplete(newState, newHistory);
    }, ANIM_DURATION);
  }, []);

  const gameState = stateHistory[stateHistory.length - 1];
  const status = getGameStatus(gameState);
  const captured = getCapturedPieces(gameState.moveHistory);
  const materialAdv = getMaterialAdvantage(gameState.moveHistory);

  // ── Close diff menu on outside click ──
  useEffect(() => {
    const handleClick = (e) => {
      if (diffMenuRef.current && !diffMenuRef.current.contains(e.target)) {
        setShowDiffMenu(false);
      }
    };
    if (showDiffMenu) document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [showDiffMenu]);

  // ── Game over detection ──
  useEffect(() => {
    if (status === 'checkmate') {
      setGameOverMsg(
        gameState.turn === WHITE
          ? 'Checkmate — Opponent wins!'
          : 'Checkmate — You win! 🎉'
      );
    } else if (status === 'stalemate') {
      setGameOverMsg('Stalemate — Draw!');
    } else if (status.startsWith('draw_')) {
      const reason = status === 'draw_50move' ? '50-Move Rule'
        : status === 'draw_insufficient' ? 'Insufficient Material'
        : 'Threefold Repetition';
      setGameOverMsg(`Draw — ${reason}`);
    } else {
      setGameOverMsg('');
    }
  }, [status, gameState.turn]);

  // ── Web Worker for AI ──
  const workerRef = useRef(null);
  const pendingAiRef = useRef(null);

  useEffect(() => {
    const w = new Worker(new URL('./chessWorker.js', import.meta.url), { type: 'module' });
    workerRef.current = w;

    w.onmessage = (e) => {
      const pending = pendingAiRef.current;
      if (!pending) return; // stale result (new game / undo happened)
      pendingAiRef.current = null;

      const result = e.data?.type === 'result' ? e.data.data : e.data;

      const elapsed = Date.now() - pending.startTime;
      const remaining = Math.max(0, pending.minDelay - elapsed);

      aiTimeoutRef.current = setTimeout(() => {
        if (result?.move) {
          const currentState = pending.history[pending.history.length - 1];
          setAiPersonality(result.personality || '');
          applyMoveWithAnimation(result.move, currentState, pending.history, () => {
            setAiThinking(false);
          });
        } else {
          setAiThinking(false);
        }
      }, remaining);
    };

    return () => {
      w.terminate();
      if (aiTimeoutRef.current) clearTimeout(aiTimeoutRef.current);
    };
  }, []);

  // ── AI Move ──
  const triggerAiMove = useCallback((currentHistory) => {
    setAiThinking(true);
    const currentState = currentHistory[currentHistory.length - 1];
    const minDelay = getThinkTime(difficulty);

    pendingAiRef.current = { history: currentHistory, startTime: Date.now(), minDelay };

    // Deep clone state for the worker (structured clone via postMessage)
    workerRef.current?.postMessage({
      state: JSON.parse(JSON.stringify(currentState)),
      difficulty,
    });
  }, [difficulty]);

  // ── Handle Square Click ──
  const handleSquareClick = useCallback((r, c) => {
    if (aiThinking || gameOverMsg || animatingMove) return;
    if (gameState.turn !== WHITE) return; // player is white

    const piece = gameState.board[r][c];

    // If we have a pending promotion, ignore clicks outside the modal
    if (pendingPromotion) return;

    // Clicking a legal move target
    if (selected && legalMoves.some(m => m.to[0] === r && m.to[1] === c)) {
      // Check if any of the moves to this square is a promotion
      const promoMove = legalMoves.find(m => m.to[0] === r && m.to[1] === c && m.special === 'promotion');

      if (promoMove) {
        setPendingPromotion({ from: selected, to: [r, c] });
        return;
      }

      // Normal move
      const move = legalMoves.find(m => m.to[0] === r && m.to[1] === c);
      if (move) {
        setSelected(null);
        setLegalMoves([]);

        applyMoveWithAnimation(move, gameState, stateHistory, (newState, newHistory) => {
          // Trigger AI if game continues
          const newStatus = getGameStatus(newState);
          if (newStatus === 'playing' || newStatus === 'check') {
            triggerAiMove(newHistory);
          }
        });
      }
      return;
    }

    // Clicking own piece → select it
    if (piece && piece.color === WHITE) {
      const moves = getMovesForSquare(gameState, r, c);
      setSelected([r, c]);
      setLegalMoves(moves);
      return;
    }

    // Clicking empty / opponent piece without selection → deselect
    setSelected(null);
    setLegalMoves([]);
  }, [gameState, selected, legalMoves, aiThinking, gameOverMsg, animatingMove, pendingPromotion, stateHistory, triggerAiMove, applyMoveWithAnimation]);

  // ── Handle Promotion Selection ──
  const handlePromotion = useCallback((pieceType) => {
    if (!pendingPromotion) return;

    const move = legalMoves.find(m =>
      m.to[0] === pendingPromotion.to[0] &&
      m.to[1] === pendingPromotion.to[1] &&
      m.promoteTo === pieceType
    );

    if (move) {
      setPendingPromotion(null);
      setSelected(null);
      setLegalMoves([]);

      applyMoveWithAnimation(move, gameState, stateHistory, (newState, newHistory) => {
        const newStatus = getGameStatus(newState);
        if (newStatus === 'playing' || newStatus === 'check') {
          triggerAiMove(newHistory);
        }
      });
      return;
    }

    setPendingPromotion(null);
    setSelected(null);
    setLegalMoves([]);
  }, [pendingPromotion, legalMoves, gameState, stateHistory, triggerAiMove]);

  // ── New Game ──
  const newGame = useCallback(() => {
    if (aiTimeoutRef.current) clearTimeout(aiTimeoutRef.current);
    if (animTimeoutRef.current) clearTimeout(animTimeoutRef.current);
    pendingAiRef.current = null;
    setAnimatingMove(null);
    setStateHistory([createInitialState()]);
    setSelected(null);
    setLegalMoves([]);
    setAiThinking(false);
    setPendingPromotion(null);
    setLastMove(null);
    setGameOverMsg('');
    setAiPersonality('');
  }, []);

  // ── Undo (undo player + AI move) ──
  const undoMove = useCallback(() => {
    if (aiThinking || stateHistory.length < 3) return;
    if (aiTimeoutRef.current) clearTimeout(aiTimeoutRef.current);
    if (animTimeoutRef.current) clearTimeout(animTimeoutRef.current);
    pendingAiRef.current = null;
    setAnimatingMove(null);
    const newHistory = stateHistory.slice(0, -2);
    setStateHistory(newHistory);
    setSelected(null);
    setLegalMoves([]);
    setAiThinking(false);
    setGameOverMsg('');

    // Update last move
    if (newHistory.length >= 2) {
      const prev = newHistory[newHistory.length - 1];
      const lastMoveEntry = prev.moveHistory[prev.moveHistory.length - 1];
      if (lastMoveEntry) {
        setLastMove({ from: lastMoveEntry.from, to: lastMoveEntry.to });
      } else {
        setLastMove(null);
      }
    } else {
      setLastMove(null);
    }
  }, [aiThinking, stateHistory]);

  // ── Status Text ──
  const statusText = aiThinking
    ? ''
    : status === 'check'
    ? 'Check!'
    : '';

  // ── Render helpers ──
  const isSquareHighlighted = (r, c) => {
    if (selected && selected[0] === r && selected[1] === c) return 'selected';
    if (lastMove) {
      if (lastMove.from[0] === r && lastMove.from[1] === c) return 'last-from';
      if (lastMove.to[0] === r && lastMove.to[1] === c) return 'last-to';
    }
    return null;
  };

  const isLegalTarget = (r, c) => legalMoves.some(m => m.to[0] === r && m.to[1] === c);
  const isCapture = (r, c) => {
    const target = gameState.board[r][c];
    return isLegalTarget(r, c) && target && target.color !== WHITE;
  };
  const isCheckSquare = (r, c) => {
    if (status !== 'check' && status !== 'checkmate') return false;
    const p = gameState.board[r][c];
    return p && p.type === KING && p.color === gameState.turn;
  };

  // ── Captured pieces display ──
  const renderCaptured = (color) => {
    const pieces = color === WHITE ? captured.w : captured.b;
    if (pieces.length === 0) return null;
    const symbols = pieces.map(t => pieceSymbol({ type: t, color }));
    return (
      <div className="chess-captured">
        {symbols.map((s, i) => <span key={i} className="chess-captured__piece">{s}</span>)}
        {materialAdv !== 0 && (
          <span className="chess-captured__adv">
            {(color === WHITE && materialAdv < 0) ? `+${Math.abs(materialAdv)}` :
             (color === BLACK && materialAdv > 0) ? `+${materialAdv}` : ''}
          </span>
        )}
      </div>
    );
  };

  // File and rank labels
  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];

  return (
    <div className="chess">
      {/* ── Opponent Bar (Black) ── */}
      <div className="chess-player chess-player--opponent">
        <div className="chess-player__info">
          <div className={`chess-player__avatar chess-player__avatar--black ${aiThinking ? 'chess-player__avatar--thinking' : ''}`}>
            <span>♚</span>
          </div>
          <div className="chess-player__details">
            <span className="chess-player__name">Opponent</span>
            {aiThinking && <span className="chess-player__thinking">Thinking<span className="chess-thinking-dots"><span>.</span><span>.</span><span>.</span></span></span>}
          </div>
        </div>
        {renderCaptured(WHITE)}
      </div>

      {/* ── Chess Board ── */}
      <div
        className="chess-board-wrap"
        style={{ '--sq-light': boardTheme.light, '--sq-dark': boardTheme.dark }}
      >
        <div className="chess-board" role="grid" aria-label="Chess board">
          {Array(8).fill(null).map((_, r) => (
            Array(8).fill(null).map((_, c) => {
              const piece = gameState.board[r][c];
              const isLight = (r + c) % 2 === 0;
              const highlight = isSquareHighlighted(r, c);
              const legal = isLegalTarget(r, c);
              const capture = isCapture(r, c);
              const check = isCheckSquare(r, c);

              return (
                <button
                  key={`${r}-${c}`}
                  className={[
                    'chess-sq',
                    isLight ? 'chess-sq--light' : 'chess-sq--dark',
                    highlight === 'selected' && 'chess-sq--selected',
                    (highlight === 'last-from' || highlight === 'last-to') && 'chess-sq--last-move',
                    check && 'chess-sq--check',
                  ].filter(Boolean).join(' ')}
                  onClick={() => handleSquareClick(r, c)}
                  data-square={files[c] + ranks[r]}
                  aria-label={`${files[c]}${ranks[r]}${piece ? ` ${piece.color === WHITE ? 'white' : 'black'} ${piece.type}` : ''}`}
                >
                  {/* Coordinate labels */}
                  {c === 0 && <span className="chess-sq__rank">{ranks[r]}</span>}
                  {r === 7 && <span className="chess-sq__file">{files[c]}</span>}

                  {/* Piece */}
                  {piece && !(animatingMove && animatingMove.to[0] === r && animatingMove.to[1] === c && animatingMove.piece?.color !== piece.color) && (
                    <span
                      className={[
                        'chess-piece',
                        `chess-piece--${piece.color}`,
                        animatingMove && animatingMove.from[0] === r && animatingMove.from[1] === c ? 'chess-piece--animating' : '',
                      ].filter(Boolean).join(' ')}
                      style={
                        animatingMove && animatingMove.from[0] === r && animatingMove.from[1] === c && animatingMove.started
                          ? { transform: `translate(${(animatingMove.to[1] - animatingMove.from[1]) * 100}%, ${(animatingMove.to[0] - animatingMove.from[0]) * 100}%)` }
                          : undefined
                      }
                    >
                      {pieceSymbol(piece)}
                    </span>
                  )}

                  {/* Legal move indicator */}
                  {legal && !capture && !piece && <span className="chess-sq__dot" />}
                  {legal && (capture || piece) && <span className="chess-sq__capture-ring" />}
                </button>
              );
            })
          ))}
        </div>
      </div>

      {/* ── Player Bar (White / You) ── */}
      <div className="chess-player chess-player--self">
        <div className="chess-player__info">
          <div className="chess-player__avatar chess-player__avatar--white">
            <span>♔</span>
          </div>
          <div className="chess-player__details">
            <span className="chess-player__name">You</span>
            {statusText && <span className="chess-player__status-badge">{statusText}</span>}
          </div>
        </div>
        {renderCaptured(BLACK)}
      </div>

      {/* ── Game Over — rendered via portal for true viewport centering ── */}
      {gameOverMsg && createPortal(
        <div className="chess-gameover">
          <div className="chess-gameover__card">
            <span className="chess-gameover__icon">
              {gameOverMsg.includes('You win') ? '🏆' : gameOverMsg.includes('Opponent') ? '💀' : '🤝'}
            </span>
            <span className="chess-gameover__label">
              {gameOverMsg.includes('You win') ? 'VICTORY' : gameOverMsg.includes('Opponent') ? 'DEFEAT' : 'DRAW'}
            </span>
            <span className="chess-gameover__text">{gameOverMsg}</span>
            <button className="chess-gameover__btn" onClick={newGame}>Play Again</button>
          </div>
        </div>,
        document.body
      )}

      {/* ── Promotion Modal — rendered via portal for true viewport centering ── */}
      {pendingPromotion && createPortal(
        <div className="chess-promo-overlay" onClick={() => setPendingPromotion(null)}>
          <div className="chess-promo" onClick={(e) => e.stopPropagation()}>
            <span className="chess-promo__title">Promote to</span>
            <div className="chess-promo__options">
              {[QUEEN, ROOK, BISHOP, KNIGHT].map(type => (
                <button
                  key={type}
                  className="chess-promo__btn"
                  onClick={() => handlePromotion(type)}
                  aria-label={`Promote to ${type}`}
                >
                  {pieceSymbol({ type, color: WHITE })}
                </button>
              ))}
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* ── Controls ── */}
      <div className="chess-controls">
        <button className="chess-ctrl-btn" onClick={newGame} title="New Game">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="1 4 1 10 7 10" />
            <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
          </svg>
          <span>New</span>
        </button>

        <button
          className="chess-ctrl-btn"
          onClick={undoMove}
          disabled={aiThinking || stateHistory.length < 3}
          title="Undo"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 14 4 9 9 4" />
            <path d="M20 20v-7a4 4 0 0 0-4-4H4" />
          </svg>
          <span>Undo</span>
        </button>

        <div className="chess-diff-wrap" ref={diffMenuRef}>
          <button
            className="chess-ctrl-btn"
            onClick={() => setShowDiffMenu(!showDiffMenu)}
            title="Difficulty"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
            <span>{difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}</span>
          </button>

          {showDiffMenu && (
            <div className="chess-diff-menu">
              {['easy', 'medium', 'hard'].map(d => (
                <button
                  key={d}
                  className={`chess-diff-menu__item ${d === difficulty ? 'chess-diff-menu__item--active' : ''}`}
                  onClick={() => { setDifficulty(d); setShowDiffMenu(false); }}
                >
                  <span>{d.charAt(0).toUpperCase() + d.slice(1)}</span>
                  <span className="chess-diff-menu__desc">
                    {d === 'easy' ? '~1000 ELO' : d === 'medium' ? '~1400 ELO' : '~1800 ELO'}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Theme Picker row ── */}
      <div className="chess-theme-row">
        {BOARD_THEMES.map(t => (
          <button
            key={t.id}
            className={`chess-theme-swatch${boardThemeId === t.id ? ' active' : ''}`}
            style={{ background: `linear-gradient(135deg, ${t.light} 50%, ${t.dark} 50%)` }}
            onClick={() => setBoardThemeId(t.id)}
            title={t.label}
            aria-label={`${t.label} board theme`}
          />
        ))}
      </div>
    </div>
  );
}
