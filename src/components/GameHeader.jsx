import { DIFFICULTIES } from '../utils/gameLogic'

const FACE = { idle: '😊', playing: '😮', won: '😎', lost: '😵' }

export default function GameHeader({ gameStatus, minesLeft, time, difficulty, onNewGame }) {
  const displayMines = Math.max(minesLeft, -99)

  return (
    <div className="game-header">
      <div className="difficulty-selector">
        {Object.entries(DIFFICULTIES).map(([key, val]) => (
          <button
            key={key}
            className={`diff-btn ${difficulty === key ? 'active' : ''}`}
            onClick={() => onNewGame(key)}
          >
            {val.label}
          </button>
        ))}
      </div>

      <div className="status-bar">
        <div className="counter mines-counter">
          <span className="counter-icon">💣</span>
          <span className="counter-value">{String(displayMines).padStart(3, '0')}</span>
        </div>

        <button
          className="reset-btn"
          onClick={() => onNewGame(difficulty)}
          title="新游戏"
        >
          {FACE[gameStatus]}
        </button>

        <div className="counter time-counter">
          <span className="counter-value">{String(time).padStart(3, '0')}</span>
          <span className="counter-icon">⏱️</span>
        </div>
      </div>
    </div>
  )
}
