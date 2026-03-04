import { useState } from 'react'
import { useGame } from './hooks/useGame'
import GameHeader from './components/GameHeader'
import Board from './components/Board'
import Leaderboard from './components/Leaderboard'
import './App.css'

export default function App() {
  const {
    board, gameStatus, difficulty, minesLeft, time,
    startNewGame, handleCellClick, handleCellRightClick, handleCellChord,
  } = useGame()

  const [showLeaderboard, setShowLeaderboard] = useState(false)

  return (
    <div className="app">
      <h1 className="title">💣 松哥手搓挖地雷</h1>

      <div className="game-container">
        <GameHeader
          gameStatus={gameStatus}
          minesLeft={minesLeft}
          time={time}
          difficulty={difficulty}
          onNewGame={startNewGame}
        />

        <div className="board-wrapper">
          <Board
            board={board}
            difficulty={difficulty}
            onCellClick={handleCellClick}
            onCellRightClick={handleCellRightClick}
            onCellChord={handleCellChord}
          />

          {(gameStatus === 'won' || gameStatus === 'lost') && (
            <div className={`game-overlay ${gameStatus}`}>
              <div className="overlay-content">
                {gameStatus === 'won' ? (
                  <>
                    <div className="overlay-icon">🎉</div>
                    <div className="overlay-title">恭喜胜利！</div>
                    <div className="overlay-time">用时 {time} 秒</div>
                  </>
                ) : (
                  <>
                    <div className="overlay-icon">💥</div>
                    <div className="overlay-title">踩雷了！</div>
                  </>
                )}
                <button className="overlay-btn" onClick={() => startNewGame(difficulty)}>
                  再来一局
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="footer-btns">
        <button className="footer-btn" onClick={() => setShowLeaderboard(true)}>
          🏆 排行榜
        </button>
        <span className="hint">左键揭开 · 右键插旗 · 双击和弦</span>
      </div>

      {showLeaderboard && <Leaderboard onClose={() => setShowLeaderboard(false)} />}
    </div>
  )
}
