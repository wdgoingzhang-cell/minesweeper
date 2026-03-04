import { memo } from 'react'
import Cell from './Cell'

const Board = memo(({ board, difficulty, onCellClick, onCellRightClick, onCellChord }) => (
  <div className={`board board-${difficulty}`} onContextMenu={e => e.preventDefault()}>
    {board.map((row, r) => (
      <div key={r} className="board-row">
        {row.map((cell, c) => (
          <Cell
            key={`${r}-${c}`}
            cell={cell}
            onClick={() => onCellClick(r, c)}
            onRightClick={e => onCellRightClick(e, r, c)}
            onDoubleClick={() => onCellChord(r, c)}
          />
        ))}
      </div>
    ))}
  </div>
))

Board.displayName = 'Board'
export default Board
