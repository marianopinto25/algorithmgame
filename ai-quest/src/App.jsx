import { useState } from 'react';
import MainMenu from './components/MainMenu';
import TreasureHunt from './components/TreasureHunt';
import DecisionDuel from './components/DecisionDuel';

export default function App() {
  const [screen, setScreen] = useState('menu');

  const handleSelectMode = (mode) => {
    if (mode === 'treasure') {
      setScreen('treasure');
    } else if (mode === 'duel') {
      setScreen('duel');
    }
  };

  const handleBackToMenu = () => {
    setScreen('menu');
  };

  if (screen === 'treasure') {
    return <TreasureHunt onBack={handleBackToMenu} />;
  }

  if (screen === 'duel') {
    return <DecisionDuel onBack={handleBackToMenu} />;
  }

  return <MainMenu onSelectMode={handleSelectMode} />;
}