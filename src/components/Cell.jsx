import { memo } from 'react'

// Classic Minesweeper number colors
const NUM_COLORS = ['', '#3b82f6', '#16a34a', '#dc2626', '#1d4ed8', '#991b1b', '#0891b2', '#374151', '#6b7280']

const Cell = memo(({ cell, onClick, onRightClick, onDoubleClick }) => {
  const { isRevealed, isFlagged, isMine, adjacentMines, isExploded, isWrongFlag } = cell

  let cls = 'cell'
  let content = null

  if (isWrongFlag) {
    cls += ' cell-wrong-flag'
    content = <span className="cell-icon">❌</span>
  } else if (isFlagged) {
    cls += ' cell-flagged'
    content = <span className="cell-icon">🚩</span>
  } else if (!isRevealed) {
    cls += ' cell-hidden'
  } else if (isExploded) {
    cls += ' cell-exploded'
    content = <span className="cell-icon">💥</span>
  } else if (isMine) {
    cls += ' cell-mine'
    content = <span className="cell-icon">💣</span>
  } else if (adjacentMines > 0) {
    cls += ' cell-revealed'
    content = (
      <span className="cell-number" style={{ color: NUM_COLORS[adjacentMines] }}>
        {adjacentMines}
      </span>
    )
  } else {
    cls += ' cell-revealed cell-empty'
  }

  return (
    <div
      className={cls}
      onClick={onClick}
      onContextMenu={onRightClick}
      onDoubleClick={onDoubleClick}
    >
      {content}
    </div>
  )
})

Cell.displayName = 'Cell'
export default Cell
