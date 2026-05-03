import Waves from './Waves';

export default function MainMenu({ onSelectMode }) {
  return (
    <div className="main-menu">
      <div className="background-layer">
        <Waves
          lineColor="#ffffff"
          backgroundColor="rgba(255, 255, 255, 0.2)"
          waveSpeedX={0.0125}
          waveSpeedY={0.01}
          waveAmpX={40}
          waveAmpY={20}
          friction={0.9}
          tension={0.01}
          maxCursorMove={120}
          xGap={12}
          yGap={36}
        />
      </div>

      <div className="menu-content">
        <h1>AI Quest</h1>
        <p>Hecho por Mariano Pinto Saucedo</p>

        <div className="menu-buttons">
          <button onClick={() => onSelectMode('treasure')}>
            Treasure Hunt
          </button>

          <button onClick={() => onSelectMode('duel')}>
            Decision Duel
          </button>
        </div>
      </div>
    </div>
  );
}