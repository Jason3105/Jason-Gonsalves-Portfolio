/* ═══════════════════════════════════════════════════════════════
   CHESS ENGINE — Complete Rules & Logic
   Full implementation of all chess rules including:
   - All piece movements
   - Castling (kingside & queenside)
   - En passant
   - Pawn promotion
   - Check / Checkmate / Stalemate detection
   - Draw detection (50-move, insufficient material, threefold repetition)
   ═══════════════════════════════════════════════════════════════ */

// ── Piece & Color Constants ──
export const PAWN = 'p';
export const KNIGHT = 'n';
export const BISHOP = 'b';
export const ROOK = 'r';
export const QUEEN = 'q';
export const KING = 'k';
export const WHITE = 'w';
export const BLACK = 'b';

// ── Unicode Piece Symbols ──
const PIECE_UNICODE = {
  wp: '♟', wn: '♞', wb: '♝', wr: '♜', wq: '♛', wk: '♚',
  bp: '♟', bn: '♞', bb: '♝', br: '♜', bq: '♛', bk: '♚',
};

export function pieceSymbol(piece) {
  return piece ? PIECE_UNICODE[piece.color + piece.type] : '';
}

// ── Piece Values (for captured pieces sorting & material advantage) ──
const PIECE_VALUES = { [PAWN]: 1, [KNIGHT]: 3, [BISHOP]: 3, [ROOK]: 5, [QUEEN]: 9, [KING]: 0 };
export function pieceValue(type) { return PIECE_VALUES[type] || 0; }

// ── Algebraic Notation Helpers ──
export function squareToAlg(r, c) {
  return String.fromCharCode(97 + c) + (8 - r);
}

export function moveToStr(move) {
  let s = squareToAlg(move.from[0], move.from[1]) + squareToAlg(move.to[0], move.to[1]);
  if (move.promoteTo) s += move.promoteTo;
  return s;
}

// ═══════════════════════════════════════════
// INITIAL STATE
// ═══════════════════════════════════════════
// Board layout: board[row][col]
// row 0 = rank 8 (black's back rank)
// row 7 = rank 1 (white's back rank)
// col 0 = file a, col 7 = file h

export function createInitialState() {
  const board = Array(8).fill(null).map(() => Array(8).fill(null));

  const backRank = [ROOK, KNIGHT, BISHOP, QUEEN, KING, BISHOP, KNIGHT, ROOK];

  for (let c = 0; c < 8; c++) {
    board[0][c] = { type: backRank[c], color: BLACK };
    board[1][c] = { type: PAWN, color: BLACK };
    board[6][c] = { type: PAWN, color: WHITE };
    board[7][c] = { type: backRank[c], color: WHITE };
  }

  return {
    board,
    turn: WHITE,
    castling: { wK: true, wQ: true, bK: true, bQ: true },
    enPassant: null,
    halfMoveClock: 0,
    fullMoveNumber: 1,
    moveHistory: [],
    positionHistory: [],
  };
}

// ═══════════════════════════════════════════
// POSITION HASH (for threefold repetition)
// ═══════════════════════════════════════════
export function positionHash(state) {
  let h = '';
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = state.board[r][c];
      h += p ? (p.color + p.type) : '--';
    }
  }
  h += state.turn;
  h += (state.castling.wK ? '1' : '0') + (state.castling.wQ ? '1' : '0');
  h += (state.castling.bK ? '1' : '0') + (state.castling.bQ ? '1' : '0');
  if (state.enPassant) h += state.enPassant[0] + '' + state.enPassant[1];
  else h += 'xx';
  return h;
}

// ═══════════════════════════════════════════
// FIND KING
// ═══════════════════════════════════════════
export function findKing(board, color) {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (p && p.type === KING && p.color === color) return [r, c];
    }
  }
  return null;
}

// ═══════════════════════════════════════════
// IS SQUARE ATTACKED?
// ═══════════════════════════════════════════
export function isSquareAttacked(board, row, col, byColor) {
  // Pawn attacks
  if (byColor === WHITE) {
    if (row + 1 < 8) {
      if (col - 1 >= 0 && board[row + 1][col - 1]?.type === PAWN && board[row + 1][col - 1]?.color === WHITE) return true;
      if (col + 1 < 8 && board[row + 1][col + 1]?.type === PAWN && board[row + 1][col + 1]?.color === WHITE) return true;
    }
  } else {
    if (row - 1 >= 0) {
      if (col - 1 >= 0 && board[row - 1][col - 1]?.type === PAWN && board[row - 1][col - 1]?.color === BLACK) return true;
      if (col + 1 < 8 && board[row - 1][col + 1]?.type === PAWN && board[row - 1][col + 1]?.color === BLACK) return true;
    }
  }

  // Knight attacks
  const knightOffsets = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
  for (const [dr, dc] of knightOffsets) {
    const nr = row + dr, nc = col + dc;
    if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
      const p = board[nr][nc];
      if (p && p.type === KNIGHT && p.color === byColor) return true;
    }
  }

  // Diagonal attacks (Bishop / Queen)
  const diagDirs = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  for (const [dr, dc] of diagDirs) {
    let nr = row + dr, nc = col + dc;
    while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
      const p = board[nr][nc];
      if (p) {
        if (p.color === byColor && (p.type === BISHOP || p.type === QUEEN)) return true;
        break;
      }
      nr += dr; nc += dc;
    }
  }

  // Straight attacks (Rook / Queen)
  const straightDirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [dr, dc] of straightDirs) {
    let nr = row + dr, nc = col + dc;
    while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
      const p = board[nr][nc];
      if (p) {
        if (p.color === byColor && (p.type === ROOK || p.type === QUEEN)) return true;
        break;
      }
      nr += dr; nc += dc;
    }
  }

  // King attacks
  const kingOffsets = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
  for (const [dr, dc] of kingOffsets) {
    const nr = row + dr, nc = col + dc;
    if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
      const p = board[nr][nc];
      if (p && p.type === KING && p.color === byColor) return true;
    }
  }

  return false;
}

// ═══════════════════════════════════════════
// IS IN CHECK
// ═══════════════════════════════════════════
export function isInCheck(board, color) {
  const kingPos = findKing(board, color);
  if (!kingPos) return false;
  const opponent = color === WHITE ? BLACK : WHITE;
  return isSquareAttacked(board, kingPos[0], kingPos[1], opponent);
}

// ═══════════════════════════════════════════
// PSEUDO-LEGAL MOVE GENERATION
// ═══════════════════════════════════════════
function generatePseudoLegalMoves(state) {
  const moves = [];
  const { board, turn: color, castling, enPassant } = state;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece || piece.color !== color) continue;

      switch (piece.type) {
        case PAWN:   genPawnMoves(board, r, c, color, enPassant, moves); break;
        case KNIGHT: genKnightMoves(board, r, c, color, moves); break;
        case BISHOP: genSlidingMoves(board, r, c, color, [[-1,-1],[-1,1],[1,-1],[1,1]], moves); break;
        case ROOK:   genSlidingMoves(board, r, c, color, [[-1,0],[1,0],[0,-1],[0,1]], moves); break;
        case QUEEN:  genSlidingMoves(board, r, c, color, [[-1,-1],[-1,1],[1,-1],[1,1],[-1,0],[1,0],[0,-1],[0,1]], moves); break;
        case KING:   genKingMoves(board, r, c, color, castling, moves); break;
      }
    }
  }

  return moves;
}

// ── Pawn Moves ──
function genPawnMoves(board, r, c, color, enPassant, moves) {
  const dir = color === WHITE ? -1 : 1;
  const startRow = color === WHITE ? 6 : 1;
  const promoRow = color === WHITE ? 0 : 7;
  const nr = r + dir;

  if (nr < 0 || nr > 7) return;

  // Forward 1
  if (!board[nr][c]) {
    if (nr === promoRow) {
      for (const pt of [QUEEN, ROOK, BISHOP, KNIGHT]) {
        moves.push({ from: [r, c], to: [nr, c], special: 'promotion', promoteTo: pt });
      }
    } else {
      moves.push({ from: [r, c], to: [nr, c] });

      // Forward 2 (only from start)
      if (r === startRow) {
        const nr2 = r + dir * 2;
        if (!board[nr2][c]) {
          moves.push({ from: [r, c], to: [nr2, c], special: 'pawnDouble' });
        }
      }
    }
  }

  // Diagonal captures
  for (const dc of [-1, 1]) {
    const nc = c + dc;
    if (nc < 0 || nc > 7) continue;

    // Normal capture
    if (board[nr][nc] && board[nr][nc].color !== color) {
      if (nr === promoRow) {
        for (const pt of [QUEEN, ROOK, BISHOP, KNIGHT]) {
          moves.push({ from: [r, c], to: [nr, nc], special: 'promotion', promoteTo: pt });
        }
      } else {
        moves.push({ from: [r, c], to: [nr, nc] });
      }
    }

    // En passant
    if (enPassant && enPassant[0] === nr && enPassant[1] === nc) {
      moves.push({ from: [r, c], to: [nr, nc], special: 'enPassant' });
    }
  }
}

// ── Knight Moves ──
function genKnightMoves(board, r, c, color, moves) {
  const offsets = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
  for (const [dr, dc] of offsets) {
    const nr = r + dr, nc = c + dc;
    if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
      const target = board[nr][nc];
      if (!target || target.color !== color) {
        moves.push({ from: [r, c], to: [nr, nc] });
      }
    }
  }
}

// ── Sliding Piece Moves (Bishop, Rook, Queen) ──
function genSlidingMoves(board, r, c, color, directions, moves) {
  for (const [dr, dc] of directions) {
    let nr = r + dr, nc = c + dc;
    while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
      const target = board[nr][nc];
      if (target) {
        if (target.color !== color) {
          moves.push({ from: [r, c], to: [nr, nc] });
        }
        break;
      }
      moves.push({ from: [r, c], to: [nr, nc] });
      nr += dr; nc += dc;
    }
  }
}

// ── King Moves (including castling) ──
function genKingMoves(board, r, c, color, castling, moves) {
  const offsets = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
  for (const [dr, dc] of offsets) {
    const nr = r + dr, nc = c + dc;
    if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
      const target = board[nr][nc];
      if (!target || target.color !== color) {
        moves.push({ from: [r, c], to: [nr, nc] });
      }
    }
  }

  // Castling
  const opponent = color === WHITE ? BLACK : WHITE;
  const row = color === WHITE ? 7 : 0;

  if (r === row && c === 4) {
    // Kingside
    const canK = color === WHITE ? castling.wK : castling.bK;
    if (canK && !board[row][5] && !board[row][6]
        && board[row][7]?.type === ROOK && board[row][7]?.color === color
        && !isSquareAttacked(board, row, 4, opponent)
        && !isSquareAttacked(board, row, 5, opponent)
        && !isSquareAttacked(board, row, 6, opponent)) {
      moves.push({ from: [r, c], to: [row, 6], special: 'castleK' });
    }

    // Queenside
    const canQ = color === WHITE ? castling.wQ : castling.bQ;
    if (canQ && !board[row][3] && !board[row][2] && !board[row][1]
        && board[row][0]?.type === ROOK && board[row][0]?.color === color
        && !isSquareAttacked(board, row, 4, opponent)
        && !isSquareAttacked(board, row, 3, opponent)
        && !isSquareAttacked(board, row, 2, opponent)) {
      moves.push({ from: [r, c], to: [row, 2], special: 'castleQ' });
    }
  }
}

// ═══════════════════════════════════════════
// MAKE / UNMAKE MOVE (mutable — for AI search)
// ═══════════════════════════════════════════
export function makeMove(state, move) {
  const piece = state.board[move.from[0]][move.from[1]];
  const captured = state.board[move.to[0]][move.to[1]];

  const undo = {
    from: move.from,
    to: move.to,
    piece,
    captured,
    castling: { ...state.castling },
    enPassant: state.enPassant,
    halfMoveClock: state.halfMoveClock,
    fullMoveNumber: state.fullMoveNumber,
    turn: state.turn,
    special: move.special || null,
    promoteTo: move.promoteTo || null,
  };

  // Move piece
  state.board[move.to[0]][move.to[1]] = (move.special === 'promotion')
    ? { type: move.promoteTo, color: piece.color }
    : piece;
  state.board[move.from[0]][move.from[1]] = null;

  // En passant capture
  if (move.special === 'enPassant') {
    undo.epPos = [move.from[0], move.to[1]];
    undo.epPiece = state.board[move.from[0]][move.to[1]];
    state.board[move.from[0]][move.to[1]] = null;
  }

  // Castling rook
  if (move.special === 'castleK') {
    const row = move.from[0];
    state.board[row][5] = state.board[row][7];
    state.board[row][7] = null;
  } else if (move.special === 'castleQ') {
    const row = move.from[0];
    state.board[row][3] = state.board[row][0];
    state.board[row][0] = null;
  }

  // Update castling rights
  if (piece.type === KING) {
    if (piece.color === WHITE) { state.castling.wK = false; state.castling.wQ = false; }
    else { state.castling.bK = false; state.castling.bQ = false; }
  }
  if (piece.type === ROOK) {
    if (move.from[0] === 7 && move.from[1] === 7) state.castling.wK = false;
    if (move.from[0] === 7 && move.from[1] === 0) state.castling.wQ = false;
    if (move.from[0] === 0 && move.from[1] === 7) state.castling.bK = false;
    if (move.from[0] === 0 && move.from[1] === 0) state.castling.bQ = false;
  }
  if (captured?.type === ROOK) {
    if (move.to[0] === 7 && move.to[1] === 7) state.castling.wK = false;
    if (move.to[0] === 7 && move.to[1] === 0) state.castling.wQ = false;
    if (move.to[0] === 0 && move.to[1] === 7) state.castling.bK = false;
    if (move.to[0] === 0 && move.to[1] === 0) state.castling.bQ = false;
  }

  // Update en passant
  state.enPassant = (move.special === 'pawnDouble')
    ? [(move.from[0] + move.to[0]) / 2, move.from[1]]
    : null;

  // Half-move clock
  if (piece.type === PAWN || captured || move.special === 'enPassant') {
    state.halfMoveClock = 0;
  } else {
    state.halfMoveClock++;
  }

  // Full move number
  if (state.turn === BLACK) state.fullMoveNumber++;

  // Switch turn
  state.turn = state.turn === WHITE ? BLACK : WHITE;

  return undo;
}

export function unmakeMove(state, undo) {
  state.turn = undo.turn;
  state.halfMoveClock = undo.halfMoveClock;
  state.fullMoveNumber = undo.fullMoveNumber;
  state.enPassant = undo.enPassant;
  state.castling.wK = undo.castling.wK;
  state.castling.wQ = undo.castling.wQ;
  state.castling.bK = undo.castling.bK;
  state.castling.bQ = undo.castling.bQ;

  // Undo castling rook
  if (undo.special === 'castleK') {
    const row = undo.from[0];
    state.board[row][7] = state.board[row][5];
    state.board[row][5] = null;
  } else if (undo.special === 'castleQ') {
    const row = undo.from[0];
    state.board[row][0] = state.board[row][3];
    state.board[row][3] = null;
  }

  // Undo en passant capture
  if (undo.special === 'enPassant' && undo.epPos) {
    state.board[undo.epPos[0]][undo.epPos[1]] = undo.epPiece;
  }

  // Restore pieces
  state.board[undo.from[0]][undo.from[1]] = undo.piece;
  state.board[undo.to[0]][undo.to[1]] = undo.captured;
}

// ═══════════════════════════════════════════
// LEGAL MOVE GENERATION
// ═══════════════════════════════════════════
export function getLegalMoves(state) {
  const pseudoMoves = generatePseudoLegalMoves(state);
  const color = state.turn;
  const opponent = color === WHITE ? BLACK : WHITE;
  const legal = [];

  for (const move of pseudoMoves) {
    const undo = makeMove(state, move);
    const kingPos = findKing(state.board, color);
    const inCheck = kingPos ? isSquareAttacked(state.board, kingPos[0], kingPos[1], opponent) : true;
    unmakeMove(state, undo);
    if (!inCheck) legal.push(move);
  }

  return legal;
}

export function getMovesForSquare(state, row, col) {
  return getLegalMoves(state).filter(m => m.from[0] === row && m.from[1] === col);
}

// ═══════════════════════════════════════════
// APPLY MOVE (immutable — for React state)
// ═══════════════════════════════════════════
export function cloneState(state) {
  return {
    board: state.board.map(row => row.map(cell => cell ? { ...cell } : null)),
    turn: state.turn,
    castling: { ...state.castling },
    enPassant: state.enPassant ? [...state.enPassant] : null,
    halfMoveClock: state.halfMoveClock,
    fullMoveNumber: state.fullMoveNumber,
    moveHistory: [...state.moveHistory],
    positionHistory: [...state.positionHistory],
  };
}

export function applyMove(state, move) {
  const piece = state.board[move.from[0]][move.from[1]];

  // Determine captured piece (handle en passant specially)
  let capturedPiece = state.board[move.to[0]][move.to[1]];
  if (move.special === 'enPassant') {
    capturedPiece = state.board[move.from[0]][move.to[1]];
  }

  // Clone and mutate
  const newState = cloneState(state);
  makeMove(newState, move);

  // Record move in history
  newState.moveHistory = [...state.moveHistory, {
    from: move.from,
    to: move.to,
    piece: { ...piece },
    captured: capturedPiece ? { ...capturedPiece } : null,
    special: move.special || null,
    promoteTo: move.promoteTo || null,
  }];

  // Record position hash
  newState.positionHistory = [...state.positionHistory, positionHash(newState)];

  return newState;
}

// ═══════════════════════════════════════════
// GAME STATUS DETECTION
// ═══════════════════════════════════════════
function isInsufficientMaterial(board) {
  const pieces = { w: [], b: [] };

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (p && p.type !== KING) {
        pieces[p.color].push({ type: p.type, sq: (r + c) % 2 });
      }
    }
  }

  const wp = pieces.w, bp = pieces.b;

  // K vs K
  if (wp.length === 0 && bp.length === 0) return true;

  // K+minor vs K
  if (wp.length === 0 && bp.length === 1 && (bp[0].type === BISHOP || bp[0].type === KNIGHT)) return true;
  if (bp.length === 0 && wp.length === 1 && (wp[0].type === BISHOP || wp[0].type === KNIGHT)) return true;

  // K+B vs K+B (same color bishops)
  if (wp.length === 1 && bp.length === 1 && wp[0].type === BISHOP && bp[0].type === BISHOP) {
    if (wp[0].sq === bp[0].sq) return true;
  }

  return false;
}

function isThreefoldRepetition(positionHistory) {
  if (positionHistory.length < 5) return false;
  const lastPos = positionHistory[positionHistory.length - 1];
  let count = 0;
  for (const pos of positionHistory) {
    if (pos === lastPos) count++;
    if (count >= 3) return true;
  }
  return false;
}

export function getGameStatus(state) {
  const legalMoves = getLegalMoves(state);
  const inCheck = isInCheck(state.board, state.turn);

  if (legalMoves.length === 0) {
    return inCheck ? 'checkmate' : 'stalemate';
  }

  if (inCheck) return 'check';

  if (state.halfMoveClock >= 100) return 'draw_50move';
  if (isInsufficientMaterial(state.board)) return 'draw_insufficient';
  if (isThreefoldRepetition(state.positionHistory)) return 'draw_threefold';

  return 'playing';
}

// ═══════════════════════════════════════════
// CAPTURED PIECES HELPER
// ═══════════════════════════════════════════
export function getCapturedPieces(moveHistory) {
  const captured = { w: [], b: [] }; // w = white pieces that were captured, b = black pieces captured

  for (const m of moveHistory) {
    if (m.captured) {
      captured[m.captured.color].push(m.captured.type);
    }
  }

  // Sort by value (highest first) for display
  const order = { [QUEEN]: 0, [ROOK]: 1, [BISHOP]: 2, [KNIGHT]: 3, [PAWN]: 4 };
  captured.w.sort((a, b) => order[a] - order[b]);
  captured.b.sort((a, b) => order[a] - order[b]);

  return captured;
}

export function getMaterialAdvantage(moveHistory) {
  const captured = getCapturedPieces(moveHistory);
  const whiteCapValue = captured.b.reduce((sum, t) => sum + pieceValue(t), 0); // white captured these black pieces
  const blackCapValue = captured.w.reduce((sum, t) => sum + pieceValue(t), 0); // black captured these white pieces
  return whiteCapValue - blackCapValue; // positive = white has material advantage
}
