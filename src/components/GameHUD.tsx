import React, { useCallback, useRef, useState } from 'react';
import { HudState } from '../game/types';

interface GameHUDProps {
  hud: HudState;
  isMuted: boolean;
  onPause: () => void;
  onToggleSound: () => void;
  onTouchJoystick: (moveX: number, moveY: number) => void;
  onTouchFiring: (firing: boolean) => void;
}

const ShipLifeIcon: React.FC<{ active: boolean }> = ({ active }) => (
  <svg
    viewBox="0 0 24 24"
    className={`life-icon ${active ? 'life-active' : 'life-lost'}`}
    aria-hidden="true"
  >
    <path
      d="M12 2L15.5 9.5L21 15L19 17.5L14.5 15.5L13.5 21H10.5L9.5 15.5L5 17.5L3 15L8.5 9.5L12 2Z"
      fill="currentColor"
    />
  </svg>
);

export const GameHUD: React.FC<GameHUDProps> = ({
  hud,
  isMuted,
  onPause,
  onToggleSound,
  onTouchJoystick,
  onTouchFiring,
}) => {
  const joyBaseRef = useRef<HTMLDivElement | null>(null);
  const joyPointerId = useRef<number | null>(null);
  const [knobOffset, setKnobOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [firePressed, setFirePressed] = useState(false);

  const progressPct = hud.isBossLevel
    ? Math.max(0, Math.min(100, (hud.bossHp / Math.max(1, hud.bossMaxHp)) * 100))
    : Math.max(0, Math.min(100, (hud.enemiesDestroyed / Math.max(1, hud.targetEnemies)) * 100));

  const updateJoystickFromPointer = useCallback(
    (clientX: number, clientY: number) => {
      const base = joyBaseRef.current;
      if (!base) return;
      const rect = base.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const maxRadius = rect.width * 0.36;

      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxRadius) {
        dx = (dx / dist) * maxRadius;
        dy = (dy / dist) * maxRadius;
      }

      setKnobOffset({ x: dx, y: dy });
      onTouchJoystick(dx / maxRadius, dy / maxRadius);
    },
    [onTouchJoystick]
  );

  const handleJoyPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    joyPointerId.current = e.pointerId;
    updateJoystickFromPointer(e.clientX, e.clientY);
  };

  const handleJoyPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyPointerId.current !== e.pointerId) return;
    e.stopPropagation();
    updateJoystickFromPointer(e.clientX, e.clientY);
  };

  const resetJoystick = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyPointerId.current !== e.pointerId) return;
    e.stopPropagation();
    joyPointerId.current = null;
    setKnobOffset({ x: 0, y: 0 });
    onTouchJoystick(0, 0);
  };

  return (
    <div className="hud-layer">
      <header className="hud-top-bar">
        <div className="hud-cluster hud-left">
          <div className="hud-chip">
            <span className="hud-label">LEVEL {hud.level}</span>
            <span className="hud-value hud-level-name">{hud.levelName}</span>
          </div>

          <div className="hud-chip">
            <span className="hud-label">LIVES</span>
            <div className="lives-row" aria-label={`${hud.lives} lives remaining`}>
              {Array.from({ length: hud.maxLives }).map((_, i) => (
                <ShipLifeIcon key={i} active={i < hud.lives} />
              ))}
            </div>
          </div>
        </div>

        <div className="hud-cluster hud-center">
          {hud.isBossLevel ? (
            <div className="boss-bar-wrap">
              <div className="boss-bar-header">
                <span className="boss-label">{hud.bossName}</span>
                <span className="boss-hp-text">
                  {hud.bossHp} / {hud.bossMaxHp}
                </span>
              </div>
              <div className="progress-track boss-track">
                <div
                  className="progress-fill boss-fill"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          ) : (
            <div className="target-bar-wrap">
              <div className="target-bar-header">
                <span className="hud-label">TARGETS</span>
                <span className="hud-value">
                  {hud.enemiesDestroyed} / {hud.targetEnemies}
                </span>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill target-fill"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}
        </div>

        <div className="hud-cluster hud-right">
          <div className="hud-chip">
            <span className="hud-label">SCORE</span>
            <span className="hud-value hud-score">{hud.score.toLocaleString()}</span>
          </div>

          <button
            type="button"
            className="hud-icon-btn"
            onClick={onToggleSound}
            title={isMuted ? 'Unmute Sound' : 'Mute Sound'}
            aria-label={isMuted ? 'Unmute Sound' : 'Mute Sound'}
          >
            {isMuted ? (
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <line x1="23" y1="9" x2="17" y2="15" />
                <line x1="17" y1="9" x2="23" y2="15" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </svg>
            )}
          </button>

          <button
            type="button"
            className="hud-icon-btn hud-pause-btn"
            onClick={onPause}
            title="Pause Game (ESC)"
            aria-label="Pause Game"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
              <rect x="6" y="4" width="4" height="16" rx="1" />
              <rect x="14" y="4" width="4" height="16" rx="1" />
            </svg>
          </button>
        </div>
      </header>

      {(hud.activePowerUp || hud.hasShield) && (
        <div className="powerup-status-strip">
          {hud.hasShield && (
            <span className="powerup-pill shield-pill">ENERGY SHIELD ACTIVE</span>
          )}
          {hud.activePowerUp && (
            <span className="powerup-pill weapon-pill">
              {hud.activePowerUp === 'spread' ? 'SPREAD LASER' : 'RAPID OVERDRIVE'}{' '}
              {Math.ceil(hud.powerUpRemainingMs / 1000)}s
            </span>
          )}
        </div>
      )}

      {/* Mobile / Touch Controls */}
      <div className="touch-controls">
        <div
          ref={joyBaseRef}
          className="virtual-joystick"
          onPointerDown={handleJoyPointerDown}
          onPointerMove={handleJoyPointerMove}
          onPointerUp={resetJoystick}
          onPointerCancel={resetJoystick}
          aria-label="Flight Stick"
        >
          <div
            className="joystick-knob"
            style={{
              transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
            }}
          />
        </div>

        <button
          type="button"
          className={`touch-fire-btn ${firePressed ? 'firing' : ''}`}
          onPointerDown={(e) => {
            e.stopPropagation();
            e.currentTarget.setPointerCapture(e.pointerId);
            setFirePressed(true);
            onTouchFiring(true);
          }}
          onPointerUp={(e) => {
            e.stopPropagation();
            setFirePressed(false);
            onTouchFiring(false);
          }}
          onPointerCancel={() => {
            setFirePressed(false);
            onTouchFiring(false);
          }}
        >
          FIRE
        </button>
      </div>
    </div>
  );
};
