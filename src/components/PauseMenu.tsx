import React from 'react';

interface PauseMenuProps {
  isMuted: boolean;
  onResume: () => void;
  onRestart: () => void;
  onMainMenu: () => void;
  onToggleSound: () => void;
}

export const PauseMenu: React.FC<PauseMenuProps> = ({
  isMuted,
  onResume,
  onRestart,
  onMainMenu,
  onToggleSound,
}) => {
  return (
    <div className="overlay-backdrop">
      <div className="modal-card glass-panel animate-fade-in">
        <div className="badge-pill">MISSION SUSPENDED</div>
        <h2 className="modal-title">PAUSED</h2>

        <div className="modal-actions">
          <button type="button" className="btn-primary" onClick={onResume}>
            RESUME
          </button>
          <button type="button" className="btn-secondary" onClick={onRestart}>
            RESTART
          </button>
          <button type="button" className="btn-secondary" onClick={onToggleSound}>
            SOUND: {isMuted ? 'OFF' : 'ON'}
          </button>
          <button type="button" className="btn-ghost" onClick={onMainMenu}>
            MAIN MENU
          </button>
        </div>
      </div>
    </div>
  );
};
