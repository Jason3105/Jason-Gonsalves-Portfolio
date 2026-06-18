/* ═══════════════════════════════════════════
   CHESS AI WEB WORKER
   Runs AI computation off the main thread
   so the UI never freezes.
   ═══════════════════════════════════════════ */

import { computeBestMove } from './chessAI.js';

self.onmessage = (e) => {
  const { state, difficulty } = e.data;
  try {
    const result = computeBestMove(state, difficulty);
    self.postMessage({ type: 'result', data: result });
  } catch (err) {
    self.postMessage({ type: 'error', message: err.message });
  }
};
