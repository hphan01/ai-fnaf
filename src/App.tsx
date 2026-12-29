import { useState } from 'react';
import { AssetStudio } from './components/AssetStudio';
import { NightGame } from './game/NightGame';
import type { GameMode } from './game/types';

export default function App() {
  const [mode, setMode] = useState<GameMode>('GAME');

  if (mode === 'STUDIO') {
    return <AssetStudio onBackToGame={() => setMode('GAME')} />;
  }

  return <NightGame onOpenStudio={() => setMode('STUDIO')} />;
}
