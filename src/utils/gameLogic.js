export const DIFFICULTIES = {
  beginner:     { rows: 9,  cols: 9,  mines: 10, label: '初级' },
  intermediate: { rows: 16, cols: 16, mines: 40, label: '中级' },
  expert:       { rows: 16, cols: 30, mines: 99, label: '高级' },
}

export function createEmptyBoard(rows, cols) {
  return Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => ({
      row: r,
      col: c,
      isMine: false,
      isRevealed: false,
      isFlagged: false,
      adjacentMines: 0,
      isExploded: false,
      isWrongFlag: false,
    }))
  )
}

export function getNeighbors(rows, cols, r, c) {
  const result = []
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue
      const nr = r + dr, nc = c + dc
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
        result.push([nr, nc])
      }
    }
  }
  return result
}

/** Place mines after the first click, guaranteeing a safe zone around (firstRow, firstCol). */
export function placeMines(board, rows, cols, mineCount, firstRow, firstCol) {
  const newBoard = board.map(row => row.map(cell => ({ ...cell })))

  const safe = new Set()
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      const r = firstRow + dr, c = firstCol + dc
      if (r >= 0 && r < rows && c >= 0 && c < cols) safe.add(`${r},${c}`)
    }
  }

  let placed = 0
  while (placed < mineCount) {
    const r = Math.floor(Math.random() * rows)
    const c = Math.floor(Math.random() * cols)
    if (!newBoard[r][c].isMine && !safe.has(`${r},${c}`)) {
      newBoard[r][c].isMine = true
      placed++
    }
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!newBoard[r][c].isMine) {
        newBoard[r][c].adjacentMines = getNeighbors(rows, cols, r, c)
          .filter(([nr, nc]) => newBoard[nr][nc].isMine).length
      }
    }
  }

  return newBoard
}

/** Iterative flood-fill reveal. Returns a new board. */
export function revealCell(board, rows, cols, startRow, startCol) {
  const newBoard = board.map(r => r.map(c => ({ ...c })))
  const stack = [[startRow, startCol]]
  const visited = new Set()

  while (stack.length > 0) {
    const [r, c] = stack.pop()
    const key = `${r},${c}`
    if (visited.has(key)) continue
    visited.add(key)

    const cell = newBoard[r][c]
    if (cell.isRevealed || cell.isFlagged) continue
    cell.isRevealed = true

    if (cell.adjacentMines === 0 && !cell.isMine) {
      for (const [nr, nc] of getNeighbors(rows, cols, r, c)) {
        if (!newBoard[nr][nc].isRevealed && !newBoard[nr][nc].isFlagged) {
          stack.push([nr, nc])
        }
      }
    }
  }

  return newBoard
}

/** Reveal all mines after game over. */
export function revealAllMines(board, explodedRow, explodedCol) {
  return board.map(row =>
    row.map(cell => {
      if (cell.row === explodedRow && cell.col === explodedCol) {
        return { ...cell, isRevealed: true, isExploded: true }
      }
      if (cell.isMine && !cell.isFlagged) {
        return { ...cell, isRevealed: true }
      }
      if (!cell.isMine && cell.isFlagged) {
        return { ...cell, isWrongFlag: true }
      }
      return cell
    })
  )
}

/** Win = every non-mine cell is revealed. */
export function checkWin(board) {
  for (const row of board)
    for (const cell of row)
      if (!cell.isMine && !cell.isRevealed) return false
  return true
}
