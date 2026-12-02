import React from 'react';
import { LevelSummary } from '../game/types';

interface LevelCompleteProps {
  summary: LevelSummary;
  onContinue: () => void;
}

export const LevelComplete: React.FC<LevelCompleteProps> = ({ summary, onContinue }) => {
  return (
    <div className="overlay-backdrop">
      <div className="modal-card glass-panel animate-fade-in">
        <div className="badge-pill badge-cyan">SECTOR SECURED</div>
        <h2 className="modal-title title-cyan">LEVEL {summary.level} COMPLETE</h2>
        <p className="modal-subtitle">{summary.levelName}</p>

        <div className="stats-grid">
          <div className="stat-box">
            <span className="stat-label">ENEMIES DESTROYED</span>
            <span className="stat-value">{summary.enemiesDestroyed}</span>
          </div>
          <div className="stat-box">
            <span className="stat-label">LEVEL SCORE</span>
            <span className="stat-value">{summary.levelScore.toLocaleString()}</span>
          </div>
          <div className="stat-box stat-wide">
            <span className="stat-label">TOTAL SCORE</span>
            <span className="stat-value stat-highlight">
              {summary.totalScore.toLocaleString()}
            </span>
          </div>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn-primary" onClick={onContinue}>
            CONTINUE
          </button>
        </div>
      </div>
    </div>
  );
};
