/* ═══════════════════════════════════════════════════════════════
   CHESS AI — Smart Opponent Engine
   Features:
   - Negamax search with alpha-beta pruning
   - Iterative deepening (searches deeper when time allows)
   - Quiescence search (extends captures to avoid horizon effect)
   - Transposition table (avoids re-evaluating same positions)
   - Piece-square tables (positional understanding)
   - Opening book (~20 grandmaster openings)
   - Personality system (varies strategy each game)
   - Move ordering (captures first for better pruning)
   - Difficulty levels (Easy/Medium/Hard)
   ═══════════════════════════════════════════════════════════════ */

import {
  PAWN, KNIGHT, BISHOP, ROOK, QUEEN, KING, WHITE, BLACK,
  getLegalMoves, makeMove, unmakeMove, isInCheck, findKing,
  isSquareAttacked, positionHash, moveToStr,
} from './chessEngine.js';

// ═══════════════════════════════════════════
// PIECE VALUES
// ═══════════════════════════════════════════
const BASE_VALUES = {
  [PAWN]: 100, [KNIGHT]: 320, [BISHOP]: 330, [ROOK]: 500, [QUEEN]: 900, [KING]: 20000,
};

// ═══════════════════════════════════════════
// PIECE-SQUARE TABLES (from white's perspective, flipped for black)
// Positive = good square for that piece
// ═══════════════════════════════════════════
const PST = {
  [PAWN]: [
    [  0,  0,  0,  0,  0,  0,  0,  0],
    [ 50, 50, 50, 50, 50, 50, 50, 50],
    [ 10, 10, 20, 30, 30, 20, 10, 10],
    [  5,  5, 10, 25, 25, 10,  5,  5],
    [  0,  0,  0, 20, 20,  0,  0,  0],
    [  5, -5,-10,  0,  0,-10, -5,  5],
    [  5, 10, 10,-20,-20, 10, 10,  5],
    [  0,  0,  0,  0,  0,  0,  0,  0],
  ],
  [KNIGHT]: [
    [-50,-40,-30,-30,-30,-30,-40,-50],
    [-40,-20,  0,  0,  0,  0,-20,-40],
    [-30,  0, 10, 15, 15, 10,  0,-30],
    [-30,  5, 15, 20, 20, 15,  5,-30],
    [-30,  0, 15, 20, 20, 15,  0,-30],
    [-30,  5, 10, 15, 15, 10,  5,-30],
    [-40,-20,  0,  5,  5,  0,-20,-40],
    [-50,-40,-30,-30,-30,-30,-40,-50],
  ],
  [BISHOP]: [
    [-20,-10,-10,-10,-10,-10,-10,-20],
    [-10,  0,  0,  0,  0,  0,  0,-10],
    [-10,  0, 10, 10, 10, 10,  0,-10],
    [-10,  5,  5, 10, 10,  5,  5,-10],
    [-10,  0,  5, 10, 10,  5,  0,-10],
    [-10, 10,  5, 10, 10,  5, 10,-10],
    [-10,  5,  0,  0,  0,  0,  5,-10],
    [-20,-10,-10,-10,-10,-10,-10,-20],
  ],
  [ROOK]: [
    [  0,  0,  0,  0,  0,  0,  0,  0],
    [  5, 10, 10, 10, 10, 10, 10,  5],
    [ -5,  0,  0,  0,  0,  0,  0, -5],
    [ -5,  0,  0,  0,  0,  0,  0, -5],
    [ -5,  0,  0,  0,  0,  0,  0, -5],
    [ -5,  0,  0,  0,  0,  0,  0, -5],
    [ -5,  0,  0,  0,  0,  0,  0, -5],
    [  0,  0,  0,  5,  5,  0,  0,  0],
  ],
  [QUEEN]: [
    [-20,-10,-10, -5, -5,-10,-10,-20],
    [-10,  0,  0,  0,  0,  0,  0,-10],
    [-10,  0,  5,  5,  5,  5,  0,-10],
    [ -5,  0,  5,  5,  5,  5,  0, -5],
    [  0,  0,  5,  5,  5,  5,  0, -5],
    [-10,  5,  5,  5,  5,  5,  0,-10],
    [-10,  0,  5,  0,  0,  0,  0,-10],
    [-20,-10,-10, -5, -5,-10,-10,-20],
  ],
  [KING]: [
    [-30,-40,-40,-50,-50,-40,-40,-30],
    [-30,-40,-40,-50,-50,-40,-40,-30],
    [-30,-40,-40,-50,-50,-40,-40,-30],
    [-30,-40,-40,-50,-50,-40,-40,-30],
    [-20,-30,-30,-40,-40,-30,-30,-20],
    [-10,-20,-20,-20,-20,-20,-20,-10],
    [ 20, 20,  0,  0,  0,  0, 20, 20],
    [ 20, 30, 10,  0,  0, 10, 30, 20],
  ],
};

// Endgame king table — encourages king to center
const KING_ENDGAME = [
  [-50,-40,-30,-20,-20,-30,-40,-50],
  [-30,-20,-10,  0,  0,-10,-20,-30],
  [-30,-10, 20, 30, 30, 20,-10,-30],
  [-30,-10, 30, 40, 40, 30,-10,-30],
  [-30,-10, 30, 40, 40, 30,-10,-30],
  [-30,-10, 20, 30, 30, 20,-10,-30],
  [-30,-30,  0,  0,  0,  0,-30,-30],
  [-50,-30,-30,-30,-30,-30,-30,-50],
];

function getPstValue(type, color, r, c, isEndgame) {
  const table = (type === KING && isEndgame) ? KING_ENDGAME : PST[type];
  if (!table) return 0;
  // White pieces: read table as-is (row 0 = rank 8)
  // Black pieces: flip the row
  const row = color === WHITE ? r : (7 - r);
  return table[row][c];
}

// ═══════════════════════════════════════════
// PERSONALITY SYSTEM
// ═══════════════════════════════════════════
const PERSONALITIES = [
  { name: 'Aggressive',  materialW: 0.85, positionalW: 1.2,  mobilityW: 1.3,  kingSafetyW: 0.8,  pawnStructW: 0.7  },
  { name: 'Positional',  materialW: 1.0,  positionalW: 1.4,  mobilityW: 1.0,  kingSafetyW: 1.1,  pawnStructW: 1.3  },
  { name: 'Defensive',   materialW: 1.1,  positionalW: 1.0,  mobilityW: 0.9,  kingSafetyW: 1.5,  pawnStructW: 1.1  },
  { name: 'Tactical',    materialW: 1.0,  positionalW: 0.9,  mobilityW: 1.2,  kingSafetyW: 1.0,  pawnStructW: 0.9  },
  { name: 'Gambiter',    materialW: 0.75, positionalW: 1.1,  mobilityW: 1.4,  kingSafetyW: 0.7,  pawnStructW: 0.8  },
  { name: 'Classical',   materialW: 1.05, positionalW: 1.15, mobilityW: 1.0,  kingSafetyW: 1.1,  pawnStructW: 1.2  },
];

function randomPersonality() {
  const p = { ...PERSONALITIES[Math.floor(Math.random() * PERSONALITIES.length)] };
  // Add ±10% random variation to each weight
  for (const key of Object.keys(p)) {
    if (key !== 'name' && typeof p[key] === 'number') {
      p[key] *= 0.9 + Math.random() * 0.2;
    }
  }
  return p;
}

// ═══════════════════════════════════════════
// EVALUATION FUNCTION
// ═══════════════════════════════════════════
const MATE_SCORE = 100000;

function countMaterial(board) {
  let total = 0;
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (p && p.type !== KING) total += BASE_VALUES[p.type];
    }
  return total;
}

function evaluate(state, personality) {
  const board = state.board;
  const sideToMove = state.turn;
  const totalMaterial = countMaterial(board);
  const isEndgame = totalMaterial < 2600; // rough endgame threshold

  let materialScore = 0;
  let positionalScore = 0;
  let mobilityScore = 0;
  let kingSafetyScore = 0;
  let pawnStructureScore = 0;

  // Track pawn columns for structure analysis
  const pawnCols = { [WHITE]: Array(8).fill(0), [BLACK]: Array(8).fill(0) };

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p) continue;

      const sign = p.color === sideToMove ? 1 : -1;

      // Material
      materialScore += sign * BASE_VALUES[p.type];

      // Positional (piece-square tables)
      positionalScore += sign * getPstValue(p.type, p.color, r, c, isEndgame);

      // Track pawns
      if (p.type === PAWN) {
        pawnCols[p.color][c]++;
      }
    }
  }

  // Mobility — number of legal moves (approximated by pseudo-legal for speed)
  // We just count current side's mobility
  const currentMoves = getLegalMoves(state);
  mobilityScore = currentMoves.length * 3;

  // Pawn structure penalties
  for (let color of [WHITE, BLACK]) {
    const sign = color === sideToMove ? 1 : -1;
    for (let c = 0; c < 8; c++) {
      // Doubled pawns
      if (pawnCols[color][c] > 1) {
        pawnStructureScore -= sign * (pawnCols[color][c] - 1) * 15;
      }
      // Isolated pawns
      const hasLeft = c > 0 && pawnCols[color][c - 1] > 0;
      const hasRight = c < 7 && pawnCols[color][c + 1] > 0;
      if (pawnCols[color][c] > 0 && !hasLeft && !hasRight) {
        pawnStructureScore -= sign * 12;
      }
    }
  }

  // King safety — pawn shield (simplified)
  for (const color of [WHITE, BLACK]) {
    const sign = color === sideToMove ? 1 : -1;
    const kingPos = findKing(board, color);
    if (kingPos && !isEndgame) {
      const [kr, kc] = kingPos;
      let shield = 0;
      const pawnRow = color === WHITE ? kr - 1 : kr + 1;
      if (pawnRow >= 0 && pawnRow < 8) {
        for (let dc = -1; dc <= 1; dc++) {
          const nc = kc + dc;
          if (nc >= 0 && nc < 8 && board[pawnRow][nc]?.type === PAWN && board[pawnRow][nc]?.color === color) {
            shield++;
          }
        }
      }
      kingSafetyScore += sign * shield * 15;
    }
  }

  // Combine with personality weights
  return Math.round(
    materialScore * personality.materialW +
    positionalScore * personality.positionalW +
    mobilityScore * personality.mobilityW +
    kingSafetyScore * personality.kingSafetyW +
    pawnStructureScore * personality.pawnStructW
  );
}

// ═══════════════════════════════════════════
// MOVE ORDERING (for better alpha-beta pruning)
// ═══════════════════════════════════════════
function scoreMove(state, move) {
  let score = 0;
  const board = state.board;
  const target = board[move.to[0]][move.to[1]];
  const piece = board[move.from[0]][move.from[1]];

  // MVV-LVA: Most Valuable Victim - Least Valuable Attacker
  if (target) {
    score += BASE_VALUES[target.type] * 10 - BASE_VALUES[piece.type];
  }

  // En passant capture
  if (move.special === 'enPassant') score += 105;

  // Promotion
  if (move.special === 'promotion') {
    score += BASE_VALUES[move.promoteTo] * 10;
  }

  // Castling is generally good
  if (move.special === 'castleK' || move.special === 'castleQ') score += 60;

  // Pawn center control
  if (piece.type === PAWN) {
    if ((move.to[1] === 3 || move.to[1] === 4) && (move.to[0] === 3 || move.to[0] === 4)) {
      score += 20;
    }
  }

  return score;
}

function orderMoves(state, moves) {
  const scored = moves.map(m => ({ move: m, score: scoreMove(state, m) }));
  scored.sort((a, b) => b.score - a.score);
  return scored.map(s => s.move);
}

// ═══════════════════════════════════════════
// TRANSPOSITION TABLE
// ═══════════════════════════════════════════
const MAX_TT_SIZE = 500000;
let transpositionTable = new Map();

function clearTT() { transpositionTable = new Map(); }

function probeTT(hash, depth, alpha, beta) {
  const entry = transpositionTable.get(hash);
  if (!entry || entry.depth < depth) return null;

  if (entry.flag === 'exact') return entry.score;
  if (entry.flag === 'lowerbound' && entry.score >= beta) return entry.score;
  if (entry.flag === 'upperbound' && entry.score <= alpha) return entry.score;

  return null;
}

function storeTT(hash, depth, score, flag) {
  if (transpositionTable.size > MAX_TT_SIZE) {
    // Evict oldest entries (simple strategy)
    const keysToDelete = [];
    let count = 0;
    for (const key of transpositionTable.keys()) {
      keysToDelete.push(key);
      count++;
      if (count > MAX_TT_SIZE / 4) break;
    }
    for (const key of keysToDelete) transpositionTable.delete(key);
  }
  transpositionTable.set(hash, { depth, score, flag });
}

// ═══════════════════════════════════════════
// QUIESCENCE SEARCH
// ═══════════════════════════════════════════
function quiescence(state, alpha, beta, personality, depthLeft) {
  const standPat = evaluate(state, personality);

  if (depthLeft <= 0) return standPat;
  if (standPat >= beta) return beta;
  if (standPat > alpha) alpha = standPat;

  // Only search captures
  const allMoves = getLegalMoves(state);
  const captures = allMoves.filter(m => {
    return state.board[m.to[0]][m.to[1]] !== null
      || m.special === 'enPassant'
      || m.special === 'promotion';
  });

  const ordered = orderMoves(state, captures);

  for (const move of ordered) {
    const undo = makeMove(state, move);
    const score = -quiescence(state, -beta, -alpha, personality, depthLeft - 1);
    unmakeMove(state, undo);

    if (score >= beta) return beta;
    if (score > alpha) alpha = score;
  }

  return alpha;
}

// ═══════════════════════════════════════════
// NEGAMAX SEARCH WITH ALPHA-BETA PRUNING
// ═══════════════════════════════════════════
let nodesSearched = 0;
let searchAborted = false;
let searchStartTime = 0;
let searchTimeLimit = 0;

function negamax(state, depth, alpha, beta, personality) {
  nodesSearched++;

  // Time check every 4096 nodes
  if ((nodesSearched & 4095) === 0 && searchTimeLimit > 0) {
    if (Date.now() - searchStartTime > searchTimeLimit) {
      searchAborted = true;
      return 0;
    }
  }
  if (searchAborted) return 0;

  // Check transposition table
  const hash = positionHash(state);
  const ttScore = probeTT(hash, depth, alpha, beta);
  if (ttScore !== null) return ttScore;

  // Leaf node — quiescence search
  if (depth <= 0) {
    return quiescence(state, alpha, beta, personality, 6);
  }

  const legalMoves = getLegalMoves(state);

  // Checkmate or stalemate
  if (legalMoves.length === 0) {
    if (isInCheck(state.board, state.turn)) {
      return -(MATE_SCORE - depth); // prefer faster checkmates
    }
    return 0; // stalemate
  }

  // 50-move rule draw
  if (state.halfMoveClock >= 100) return 0;

  const ordered = orderMoves(state, legalMoves);
  let bestScore = -Infinity;
  let flag = 'upperbound';

  for (const move of ordered) {
    const undo = makeMove(state, move);
    const score = -negamax(state, depth - 1, -beta, -alpha, personality);
    unmakeMove(state, undo);

    if (score > bestScore) bestScore = score;

    if (score > alpha) {
      alpha = score;
      flag = 'exact';
    }

    if (alpha >= beta) {
      flag = 'lowerbound';
      break;
    }
  }

  storeTT(hash, depth, bestScore, flag);
  return bestScore;
}

// ═══════════════════════════════════════════
// OPENING BOOK
// ═══════════════════════════════════════════
// Key: move sequence separated by '/', Value: array of response moves
// Only entries where it's BLACK's turn to move (AI plays black)
const OPENING_BOOK = {
  // After 1.e4
  'e2e4': ['e7e5', 'c7c5', 'e7e6', 'c7c6', 'd7d5', 'g8f6'],

  // Open Game: 1.e4 e5
  'e2e4/e7e5/g1f3': ['b8c6', 'g8f6'],
  'e2e4/e7e5/g1f3/b8c6/f1b5': ['a7a6', 'g8f6', 'f8c5'],
  'e2e4/e7e5/g1f3/b8c6/f1c4': ['f8c5', 'g8f6'],
  'e2e4/e7e5/g1f3/b8c6/d2d4': ['e5d4'],
  'e2e4/e7e5/g1f3/g8f6/f1c4': ['f8c5', 'f6e4'],
  'e2e4/e7e5/f1c4': ['g8f6', 'f8c5'],
  'e2e4/e7e5/d2d4': ['e5d4'],

  // Sicilian Defense: 1.e4 c5
  'e2e4/c7c5/g1f3': ['d7d6', 'b8c6', 'e7e6'],
  'e2e4/c7c5/g1f3/d7d6/d2d4': ['c5d4'],
  'e2e4/c7c5/g1f3/b8c6/d2d4': ['c5d4'],
  'e2e4/c7c5/b1c3': ['b8c6', 'd7d6'],
  'e2e4/c7c5/c2c3': ['d7d5', 'g8f6'],

  // French Defense: 1.e4 e6
  'e2e4/e7e6/d2d4': ['d7d5'],
  'e2e4/e7e6/d2d4/d7d5/b1c3': ['g8f6', 'f8b4'],
  'e2e4/e7e6/d2d4/d7d5/e4e5': ['c7c5'],
  'e2e4/e7e6/d2d4/d7d5/b1d2': ['g8f6', 'c7c5'],

  // Caro-Kann: 1.e4 c6
  'e2e4/c7c6/d2d4': ['d7d5'],
  'e2e4/c7c6/d2d4/d7d5/b1c3': ['d5e4'],
  'e2e4/c7c6/d2d4/d7d5/e4e5': ['c8f5'],

  // Scandinavian: 1.e4 d5
  'e2e4/d7d5/e4d5': ['d8d5', 'g8f6'],

  // Alekhine: 1.e4 Nf6
  'e2e4/g8f6/e4e5': ['f6d5'],

  // After 1.d4
  'd2d4': ['d7d5', 'g8f6', 'e7e6', 'f7f5'],

  // Queen's Gambit: 1.d4 d5 2.c4
  'd2d4/d7d5/c2c4': ['e7e6', 'c7c6', 'd5c4'],
  'd2d4/d7d5/c2c4/e7e6/b1c3': ['g8f6'],
  'd2d4/d7d5/c2c4/c7c6/g1f3': ['g8f6'],
  'd2d4/d7d5/g1f3': ['g8f6', 'e7e6'],

  // Indian Defenses: 1.d4 Nf6
  'd2d4/g8f6/c2c4': ['g7g6', 'e7e6', 'e7e5', 'c7c5'],
  'd2d4/g8f6/c2c4/g7g6/b1c3': ['d7d5', 'f8g7'],
  'd2d4/g8f6/c2c4/e7e6/g1f3': ['f8b4', 'b7b6', 'd7d5'],
  'd2d4/g8f6/g1f3': ['g7g6', 'e7e6', 'd7d5'],

  // English Opening: 1.c4
  'c2c4': ['e7e5', 'g8f6', 'c7c5', 'e7e6'],
  'c2c4/e7e5/b1c3': ['g8f6', 'f8b4'],

  // Reti Opening: 1.Nf3
  'g1f3': ['d7d5', 'g8f6', 'c7c5'],
  'g1f3/d7d5/c2c4': ['e7e6', 'c7c6'],

  // London System response
  'd2d4/d7d5/c8f4': ['g8f6', 'c7c5', 'e7e6'],
};

function getBookMove(moveHistory) {
  if (moveHistory.length > 14) return null; // leave book after ~7 moves

  const key = moveHistory.map(m => moveToStr(m)).join('/');
  const responses = OPENING_BOOK[key];

  if (!responses || responses.length === 0) return null;

  // Randomly pick one of the book responses
  return responses[Math.floor(Math.random() * responses.length)];
}

function bookMoveToMove(bookStr, legalMoves) {
  // Convert "e7e5" to a move object by matching against legal moves
  for (const m of legalMoves) {
    if (moveToStr(m) === bookStr) return m;
    // Also check without promotion suffix for non-promotion moves
    if (moveToStr(m).startsWith(bookStr) && !m.promoteTo) return m;
  }
  return null;
}

// ═══════════════════════════════════════════
// DIFFICULTY SETTINGS
// ═══════════════════════════════════════════
const DIFFICULTY = {
  easy:   { depth: 3, randomness: 0.20, useBook: true, timeLimit: 2000, minDelay: 300  },
  medium: { depth: 4, randomness: 0.05, useBook: true, timeLimit: 3000, minDelay: 400  },
  hard:   { depth: 5, randomness: 0,    useBook: true, timeLimit: 4000, minDelay: 500  },
};

// ═══════════════════════════════════════════
// MAIN API: COMPUTE BEST MOVE
// ═══════════════════════════════════════════
export function computeBestMove(state, difficulty = 'medium') {
  const config = DIFFICULTY[difficulty] || DIFFICULTY.medium;
  const personality = randomPersonality();
  const legalMoves = getLegalMoves(state);

  if (legalMoves.length === 0) return null;
  if (legalMoves.length === 1) return { move: legalMoves[0], personality: personality.name };

  // Try opening book first
  if (config.useBook) {
    const bookStr = getBookMove(state.moveHistory);
    if (bookStr) {
      const bookMove = bookMoveToMove(bookStr, legalMoves);
      if (bookMove) return { move: bookMove, personality: personality.name, fromBook: true };
    }
  }

  // Clear transposition table for fresh search
  clearTT();
  nodesSearched = 0;
  searchAborted = false;
  searchStartTime = Date.now();
  searchTimeLimit = config.timeLimit || 3000;

  // Iterative deepening with time limit
  let bestMove = legalMoves[0];
  let bestScore = -Infinity;

  for (let d = 1; d <= config.depth; d++) {
    let currentBest = legalMoves[0];
    let currentBestScore = -Infinity;

    const ordered = orderMoves(state, legalMoves);

    for (const move of ordered) {
      const undo = makeMove(state, move);
      const score = -negamax(state, d - 1, -Infinity, Infinity, personality);
      unmakeMove(state, undo);

      if (searchAborted) break;

      if (score > currentBestScore) {
        currentBestScore = score;
        currentBest = move;
      }
    }

    // Only update best if this depth completed fully
    if (!searchAborted) {
      bestMove = currentBest;
      bestScore = currentBestScore;
    }

    if (searchAborted || bestScore > MATE_SCORE - 100) break;
  }

  // Add randomness for lower difficulties
  if (config.randomness > 0 && Math.random() < config.randomness && !searchAborted) {
    const scored = legalMoves.map(m => {
      const undo = makeMove(state, m);
      const s = -negamax(state, 1, -Infinity, Infinity, personality);
      unmakeMove(state, undo);
      return { move: m, score: s };
    });
    scored.sort((a, b) => b.score - a.score);
    const topN = scored.slice(0, Math.min(3, scored.length));
    bestMove = topN[Math.floor(Math.random() * topN.length)].move;
  }

  return { move: bestMove, personality: personality.name, nodes: nodesSearched };
}

export function getThinkTime(difficulty = 'medium') {
  const config = DIFFICULTY[difficulty] || DIFFICULTY.medium;
  return config.minDelay || 400;
}
