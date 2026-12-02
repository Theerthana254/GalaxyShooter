import React from 'react';
import { GameEndSummary } from '../game/types';

interface GameOverProps {
  summary: GameEndSummary;
  onPlayAgain: () => void;
  onMainMenu: () => void;
}

export const GameOver: React.FC<GameOverProps> = ({
  summary,
  onPlayAgain,
  onMainMenu,
}) => {
  return (
    <div className="overlay-backdrop">
      <div className="modal-card glass-panel modal-danger animate-fade-in">
        <div className="badge-pill badge-magenta">SHIP DESTROYED</div>
        <h2 className="modal-title title-magenta">GAME OVER</h2>

        <div className="stats-grid">
          <div className="stat-box">
            <span className="stat-label">LEVEL REACHED</span>
            <span className="stat-value">
              {summary.levelReached} — {summary.levelName}
            </span>
          </div>
          <div className="stat-box">
            <span className="stat-label">FINAL SCORE</span>
            <span className="stat-value stat-highlight">
              {summary.finalScore.toLocaleString()}
            </span>
          </div>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn-primary" onClick={onPlayAgain}>
            PLAY AGAIN
          </button>
          <button type="button" className="btn-ghost" onClick={onMainMenu}>
            MAIN MENU
          </button>
        </div>
      </div>
    </div>
  );
};
