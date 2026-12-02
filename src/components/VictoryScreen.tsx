import React from 'react';
import { GameEndSummary } from '../game/types';

interface VictoryScreenProps {
  summary: GameEndSummary;
  onPlayAgain: () => void;
  onMainMenu: () => void;
}

export const VictoryScreen: React.FC<VictoryScreenProps> = ({
  summary,
  onPlayAgain,
  onMainMenu,
}) => {
  return (
    <div className="overlay-backdrop victory-backdrop">
      <div className="victory-sparkles" aria-hidden="true">
        <span className="sparkle s1" />
        <span className="sparkle s2" />
        <span className="sparkle s3" />
        <span className="sparkle s4" />
        <span className="sparkle s5" />
        <span className="sparkle s6" />
      </div>

      <div className="modal-card glass-panel victory-card animate-victory-pop">
        <div className="victory-emblem" aria-hidden="true">
          <svg viewBox="0 0 64 64" width="60" height="60" fill="none">
            <polygon
              points="32,4 40,22 60,24 45,38 49,58 32,48 15,58 19,38 4,24 24,22"
              fill="url(#champGrad)"
              stroke="#67e8f9"
              strokeWidth="2"
            />
            <defs>
              <linearGradient id="champGrad" x1="0" y1="0" x2="64" y2="64">
                <stop offset="0%" stopColor="#00f2ff" />
                <stop offset="55%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#a855f7" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        <div className="badge-pill badge-cyan">ALL 5 SECTORS LIBERATED</div>
        <h2 className="victory-title">GALAXY DEFENDER CHAMPION</h2>
        <p className="modal-subtitle">
          Congratulations, Pilot! You destroyed the Omega Void Leviathan and saved the galaxy.
        </p>

        <div className="stats-grid">
          <div className="stat-box stat-wide">
            <span className="stat-label">TOTAL SCORE</span>
            <span className="stat-value stat-champion">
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
