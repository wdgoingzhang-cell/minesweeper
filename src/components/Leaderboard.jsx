import { useState, useEffect } from 'react'
import { DIFFICULTIES } from '../utils/gameLogic'

export default function Leaderboard({ onClose }) {
  const [scores, setScores] = useState({})
  const [activeTab, setActiveTab] = useState('beginner')

  useEffect(() => {
    try {
      setScores(JSON.parse(localStorage.getItem('minesweeper_scores') || '{}'))
    } catch (_) {}
  }, [])

  const clearScores = () => {
    localStorage.removeItem('minesweeper_scores')
    setScores({})
  }

  const MEDALS = ['🥇', '🥈', '🥉']

  return (
    <div className="leaderboard-overlay" onClick={onClose}>
      <div className="leaderboard" onClick={e => e.stopPropagation()}>
        <div className="leaderboard-header">
          <h2>🏆 排行榜</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="leaderboard-tabs">
          {Object.entries(DIFFICULTIES).map(([key, val]) => (
            <button
              key={key}
              className={`tab-btn ${activeTab === key ? 'active' : ''}`}
              onClick={() => setActiveTab(key)}
            >
              {val.label}
            </button>
          ))}
        </div>

        <div className="leaderboard-content">
          {scores[activeTab]?.length > 0 ? (
            <table className="scores-table">
              <thead>
                <tr>
                  <th>排名</th>
                  <th>用时</th>
                  <th>日期</th>
                </tr>
              </thead>
              <tbody>
                {scores[activeTab].map((s, i) => (
                  <tr key={i} className={i === 0 ? 'top-score' : ''}>
                    <td>{MEDALS[i] ?? i + 1}</td>
                    <td>{s.time} 秒</td>
                    <td>{new Date(s.date).toLocaleDateString('zh-CN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="no-scores">暂无记录，快来挑战吧！</p>
          )}
        </div>

        <button className="clear-btn" onClick={clearScores}>
          清除所有记录
        </button>
      </div>
    </div>
  )
}
