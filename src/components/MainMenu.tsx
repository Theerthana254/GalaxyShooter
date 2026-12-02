import React, { useState } from 'react';

interface MainMenuProps {
  isMuted: boolean;
  onPlay: () => void;
  onToggleSound: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  isMuted,
  onPlay,
  onToggleSound,
}) => {
  const [showHowToPlay, setShowHowToPlay] = useState(false);

  return (
    <div className="overlay-backdrop">
      <div className="menu-card glass-panel animate-fade-in">
        <div className="badge-pill">5-SECTOR ARCADE CAMPAIGN</div>

        <h1 className="game-title">
          <span className="title-accent">GALAXY</span> SHOOTER
        </h1>

        <p className="game-subtitle">
          Pilot the Vanguard-X interceptor, survive five escalating cosmic sectors, and defeat the Omega Void Leviathan.
        </p>

        <div className="menu-actions">
          <button
            type="button"
            className="btn-primary btn-play"
            onClick={onPlay}
          >
            PLAY
          </button>

          <div className="menu-secondary-row">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setShowHowToPlay((prev) => !prev)}
            >
              {showHowToPlay ? 'CLOSE GUIDE' : 'HOW TO PLAY'}
            </button>

            <button
              type="button"
              className={`btn-secondary ${isMuted ? 'sound-muted' : 'sound-on'}`}
              onClick={onToggleSound}
              aria-pressed={!isMuted}
            >
              SOUND: {isMuted ? 'OFF' : 'ON'}
            </button>
          </div>
        </div>

        {showHowToPlay && (
          <div className="how-to-play-panel">
            <h3>FLIGHT CONTROLS & MISSION BRIEFING</h3>
            <div className="guide-grid">
              <div className="guide-item">
                <span className="guide-key">WASD / ARROWS / MOUSE</span>
                <span className="guide-desc">Steer your interceptor smoothly</span>
              </div>
              <div className="guide-item">
                <span className="guide-key">SPACE / LEFT CLICK</span>
                <span className="guide-desc">Fire twin plasma cannons</span>
              </div>
              <div className="guide-item">
                <span className="guide-key">ESC / ENTER</span>
                <span className="guide-desc">Pause game / Confirm screens</span>
              </div>
              <div className="guide-item">
                <span className="guide-key">MOBILE TOUCH</span>
                <span className="guide-desc">Left virtual stick &amp; FIRE button</span>
              </div>
            </div>
            <p className="guide-note">
              You have 3 lives per level. Collect energy cores for Spread Shot, Rapid Overdrive, or an Energy Shield.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
