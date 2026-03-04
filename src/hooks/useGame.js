import { useState, useEffect, useCallback, useRef } from 'react'
import {
  DIFFICULTIES,
  createEmptyBoard,
  placeMines,
  revealCell,
  revealAllMines,
  checkWin,
  getNeighbors,
} from '../utils/gameLogic'

function saveScore(difficulty, time) {
  try {
    const key = 'minesweeper_scores'
    const stored = JSON.parse(localStorage.getItem(key) || '{}')
    if (!stored[difficulty]) stored[difficulty] = []
    stored[difficulty].push({ time, date: new Date().toISOString() })
    stored[difficulty].sort((a, b) => a.time - b.time)
    stored[difficulty] = stored[difficulty].slice(0, 10)
    localStorage.setItem(key, JSON.stringify(stored))
  } catch (_) {}
}

export function useGame() {
  const [difficulty, setDifficulty] = useState('beginner')
  const [board, setBoard] = useState(() =>
    createEmptyBoard(DIFFICULTIES.beginner.rows, DIFFICULTIES.beginner.cols)
  )
  const [gameStatus, setGameStatus] = useState('idle') // idle | playing | won | lost
  const [minesLeft, setMinesLeft] = useState(DIFFICULTIES.beginner.mines)
  const [time, setTime] = useState(0)
  const [isFirstClick, setIsFirstClick] = useState(true)

  const timerRef = useRef(null)
  const timeRef = useRef(0)  // always holds latest time for score saving

  const { rows, cols, mines } = DIFFICULTIES[difficulty]

  // ── Timer ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (gameStatus === 'playing') {
      timerRef.current = setInterval(() => {
        setTime(t => {
          const next = Math.min(t + 1, 999)
          timeRef.current = next
          return next
        })
      }, 1000)
    } else {
      clearInterval(timerRef.current)
    }
    return () => clearInterval(timerRef.current)
  }, [gameStatus])

  // ── New game ───────────────────────────────────────────────────────────────
  const startNewGame = useCallback((newDifficulty) => {
    clearInterval(timerRef.current)
    const d = DIFFICULTIES[newDifficulty]
    setDifficulty(newDifficulty)
    setBoard(createEmptyBoard(d.rows, d.cols))
    setGameStatus('idle')
    setMinesLeft(d.mines)
    setTime(0)
    timeRef.current = 0
    setIsFirstClick(true)
  }, [])

  // ── Left click ─────────────────────────────────────────────────────────────
  const handleCellClick = useCallback((row, col) => {
    if (gameStatus === 'won' || gameStatus === 'lost') return
    const cell = board[row][col]
    if (cell.isRevealed || cell.isFlagged) return

    let currentBoard = board

    if (isFirstClick) {
      currentBoard = placeMines(board, rows, cols, mines, row, col)
      setIsFirstClick(false)
      setGameStatus('playing')
    }

    if (currentBoard[row][col].isMine) {
      setBoard(revealAllMines(currentBoard, row, col))
      setGameStatus('lost')
      return
    }

    const newBoard = revealCell(currentBoard, rows, cols, row, col)

    if (checkWin(newBoard)) {
      const wonBoard = newBoard.map(r =>
        r.map(c => (c.isMine ? { ...c, isFlagged: true } : c))
      )
      setBoard(wonBoard)
      setGameStatus('won')
      setMinesLeft(0)
      saveScore(difficulty, timeRef.current)
    } else {
      setBoard(newBoard)
    }
  }, [board, gameStatus, isFirstClick, rows, cols, mines, difficulty])

  // ── Right click (flag) ─────────────────────────────────────────────────────
  const handleCellRightClick = useCallback((e, row, col) => {
    e.preventDefault()
    if (gameStatus !== 'playing') return
    const cell = board[row][col]
    if (cell.isRevealed) return

    const newBoard = board.map(r => r.map(c => ({ ...c })))
    const target = newBoard[row][col]
    if (!target.isFlagged) {
      target.isFlagged = true
      setMinesLeft(m => m - 1)
    } else {
      target.isFlagged = false
      setMinesLeft(m => m + 1)
    }
    setBoard(newBoard)
  }, [board, gameStatus])

  // ── Double click (chord) ───────────────────────────────────────────────────
  const handleCellChord = useCallback((row, col) => {
    if (gameStatus !== 'playing') return
    const cell = board[row][col]
    if (!cell.isRevealed || cell.adjacentMines === 0) return

    const neighbors = getNeighbors(rows, cols, row, col)
    const flagCount = neighbors.filter(([nr, nc]) => board[nr][nc].isFlagged).length
    if (flagCount !== cell.adjacentMines) return

    // Check for incorrectly placed flags (mine exposed)
    let hitRow = -1, hitCol = -1
    for (const [nr, nc] of neighbors) {
      if (!board[nr][nc].isFlagged && board[nr][nc].isMine) {
        hitRow = nr; hitCol = nc; break
      }
    }
    if (hitRow >= 0) {
      setBoard(revealAllMines(board, hitRow, hitCol))
      setGameStatus('lost')
      return
    }

    let currentBoard = board
    for (const [nr, nc] of neighbors) {
      if (!currentBoard[nr][nc].isFlagged && !currentBoard[nr][nc].isRevealed) {
        currentBoard = revealCell(currentBoard, rows, cols, nr, nc)
      }
    }

    if (checkWin(currentBoard)) {
      const wonBoard = currentBoard.map(r =>
        r.map(c => (c.isMine ? { ...c, isFlagged: true } : c))
      )
      setBoard(wonBoard)
      setGameStatus('won')
      setMinesLeft(0)
      saveScore(difficulty, timeRef.current)
    } else {
      setBoard(currentBoard)
    }
  }, [board, gameStatus, rows, cols, difficulty])

  return {
    board, gameStatus, difficulty, minesLeft, time,
    startNewGame, handleCellClick, handleCellRightClick, handleCellChord,
  }
}
