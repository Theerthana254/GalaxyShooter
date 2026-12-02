import React from 'react';
import { GameHUD } from './components/GameHUD';
import { GameOver } from './components/GameOver';
import { LevelComplete } from './components/LevelComplete';
import { MainMenu } from './components/MainMenu';
import { PauseMenu } from './components/PauseMenu';
import { VictoryScreen } from './components/VictoryScreen';
import { useGame } from './hooks/useGame';

export const App: React.FC = () => {
  const {
    containerRef,
    screen,
    hud,
    levelSummary,
    endSummary,
    isMuted,
    startGame,
    continueLevel,
    pauseGame,
    resumeGame,
    returnToMenu,
    toggleSound,
    setTouchJoystick,
    setTouchFiring,
  } = useGame();

  return (
    <main className="app-shell">
      <div ref={containerRef} className="phaser-canvas-host" />

      {screen === 'menu' && (
        <MainMenu
          isMuted={isMuted}
          onPlay={startGame}
          onToggleSound={toggleSound}
        />
      )}

      {(screen === 'playing' || screen === 'paused') && (
        <GameHUD
          hud={hud}
          isMuted={isMuted}
          onPause={pauseGame}
          onToggleSound={toggleSound}
          onTouchJoystick={setTouchJoystick}
          onTouchFiring={setTouchFiring}
        />
      )}

      {screen === 'paused' && (
        <PauseMenu
          isMuted={isMuted}
          onResume={resumeGame}
          onRestart={startGame}
          onMainMenu={returnToMenu}
          onToggleSound={toggleSound}
        />
      )}

      {screen === 'levelComplete' && levelSummary && (
        <LevelComplete summary={levelSummary} onContinue={continueLevel} />
      )}

      {screen === 'gameOver' && endSummary && (
        <GameOver
          summary={endSummary}
          onPlayAgain={startGame}
          onMainMenu={returnToMenu}
        />
      )}

      {screen === 'victory' && endSummary && (
        <VictoryScreen
          summary={endSummary}
          onPlayAgain={startGame}
          onMainMenu={returnToMenu}
        />
      )}
    </main>
  );
};

export default App;
