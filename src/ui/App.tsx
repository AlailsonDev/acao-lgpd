import { useEffect, useState } from 'react';
import { preloadCharacters } from '../game/characters/models';
import { GameScene } from '../game/scene/GameScene';
import { useGame } from '../game/store';
import { attachKeyboard } from '../game/systems/input';
import { HUD } from './HUD';
import { DialogBox } from './DialogBox';
import { PauseMenu } from './Modals';
import { TouchControls } from './TouchControls';
import { MinigameHost } from './minigames/Minigames';
import { MainMenu, CreateScreen, EndScreen } from './Screens';

export function App() {
  const screen = useGame((s) => s.screen);
  const textSize = useGame((s) => s.settings.textSize);
  const [progress, setProgress] = useState<{ done: number; total: number; error?: string }>({ done: 0, total: 1 });
  const [loaded, setLoaded] = useState(false);
  useEffect(() => attachKeyboard(), []);
  useEffect(() => {
    preloadCharacters((done, total) => setProgress({ done, total }))
      .then(() => setLoaded(true))
      .catch((e) => setProgress((p) => ({ ...p, error: String(e) })));
  }, []);
  useEffect(() => {
    document.documentElement.classList.remove('ts-0', 'ts-1', 'ts-2');
    document.documentElement.classList.add(`ts-${textSize}`);
  }, [textSize]);

  if (!loaded) {
    return (
      <div className="loading-screen">
        <div>
          <h1>Operação LGPD</h1>
          <p>{progress.error ? `Não foi possível carregar os personagens: ${progress.error}` : 'Chegando ao escritório…'}</p>
          <div className="loading-bar"><div style={{ width: `${Math.round((progress.done / progress.total) * 100)}%` }} /></div>
        </div>
      </div>
    );
  }
  return (
    <>
      <GameScene />
      {screen === 'menu' && <MainMenu />}
      {screen === 'create' && <CreateScreen />}
      {screen === 'playing' && (
        <div className="ui-layer">
          <HUD />
          <DialogBox />
          <TouchControls />
        </div>
      )}
      {screen === 'playing' && <PauseMenu />}
      {screen === 'playing' && <MinigameHost />}
      {screen === 'ending' && <EndScreen />}
    </>
  );
}
