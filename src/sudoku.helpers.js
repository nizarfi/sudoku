import {
  ALL_DIGITS,
  BOX_SIZE,
  GRID_SIZE,
  createPuzzle,
  isCandidateAllowed,
} from './sudoku.logic.js'

export function createEmptyNoteGrid() {
  return Array.from({ length: GRID_SIZE }, () =>
    Array.from({ length: GRID_SIZE }, () => []),
  )
}

export function createEmptyTagGrid() {
  return Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(null))
}

export function cloneNoteGrid(grid) {
  return grid.map((row) => row.map((notes) => [...notes]))
}

export function cloneTagGrid(grid) {
  return grid.map((row) => [...row])
}

export function clonePuzzleState(puzzle) {
  return {
    board: puzzle.board.map((row) => [...row]),
    givens: puzzle.givens.map((row) => [...row]),
    solution: puzzle.solution.map((row) => [...row]),
    centerNotes: cloneNoteGrid(puzzle.centerNotes),
    cornerNotes: cloneNoteGrid(puzzle.cornerNotes),
    colorTags: cloneTagGrid(puzzle.colorTags),
  }
}

export function createGamePuzzle(difficulty) {
  const { board, givens, solution } = createPuzzle(difficulty)

  return {
    board,
    givens,
    solution,
    centerNotes: createEmptyNoteGrid(),
    cornerNotes: createEmptyNoteGrid(),
    colorTags: createEmptyTagGrid(),
  }
}

export function countFilledCells(board) {
  return board.flat().filter((value) => value !== 0).length
}

export function countPlacedDigits(board) {
  const counts = Object.fromEntries(ALL_DIGITS.map((digit) => [digit, 0]))

  for (const row of board) {
    for (const value of row) {
      if (value !== 0) {
        counts[value] += 1
      }
    }
  }

  return counts
}

export function formatElapsedTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60

  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export function sameBox(rowA, colA, rowB, colB) {
  return (
    Math.floor(rowA / BOX_SIZE) === Math.floor(rowB / BOX_SIZE) &&
    Math.floor(colA / BOX_SIZE) === Math.floor(colB / BOX_SIZE)
  )
}

export function getCandidates(board, row, col) {
  if (board[row][col] !== 0) {
    return []
  }

  return ALL_DIGITS.filter((digit) => isCandidateAllowed(board, row, col, digit))
}

export function isEditableCell(puzzle, row, col) {
  return !puzzle.givens[row][col]
}

export function toggleDigitInList(list, digit) {
  const exists = list.includes(digit)
  const next = exists ? list.filter((item) => item !== digit) : [...list, digit]
  return next.sort((left, right) => left - right)
}

export function splitCornerNotes(notes) {
  const ordered = [...notes].sort((left, right) => left - right)
  return [
    ordered.slice(0, 2).join(''),
    ordered.slice(2, 4).join(''),
    ordered.slice(4, 6).join(''),
    ordered.slice(6).join(''),
  ]
}

export function buildCompletedUnits(board, conflicts) {
  const rows = new Set()
  const cols = new Set()
  const boxes = new Set()

  for (let row = 0; row < GRID_SIZE; row += 1) {
    const rowComplete =
      board[row].every((value) => value !== 0) &&
      board[row].every((_, col) => !conflicts.has(`${row}-${col}`))

    if (rowComplete) {
      rows.add(row)
    }
  }

  for (let col = 0; col < GRID_SIZE; col += 1) {
    let isComplete = true

    for (let row = 0; row < GRID_SIZE; row += 1) {
      if (board[row][col] === 0 || conflicts.has(`${row}-${col}`)) {
        isComplete = false
        break
      }
    }

    if (isComplete) {
      cols.add(col)
    }
  }

  for (let boxRow = 0; boxRow < GRID_SIZE; boxRow += BOX_SIZE) {
    for (let boxCol = 0; boxCol < GRID_SIZE; boxCol += BOX_SIZE) {
      let isComplete = true

      for (let row = boxRow; row < boxRow + BOX_SIZE; row += 1) {
        for (let col = boxCol; col < boxCol + BOX_SIZE; col += 1) {
          if (board[row][col] === 0 || conflicts.has(`${row}-${col}`)) {
            isComplete = false
            break
          }
        }
      }

      if (isComplete) {
        boxes.add(`${boxRow / BOX_SIZE}-${boxCol / BOX_SIZE}`)
      }
    }
  }

  return { rows, cols, boxes }
}

export function findHintTarget(puzzle, selection) {
  const tryCell = (row, col) => {
    if (!isEditableCell(puzzle, row, col)) {
      return null
    }

    const currentValue = puzzle.board[row][col]
    const solutionValue = puzzle.solution[row][col]
    if (currentValue === solutionValue) {
      return null
    }

    const candidates = getCandidates(puzzle.board, row, col)

    return {
      row,
      col,
      digit: solutionValue,
      candidates,
    }
  }

  if (selection) {
    const preferred = tryCell(selection.row, selection.col)
    if (preferred) {
      return preferred
    }
  }

  let bestHint = null

  for (let row = 0; row < GRID_SIZE; row += 1) {
    for (let col = 0; col < GRID_SIZE; col += 1) {
      const candidate = tryCell(row, col)
      if (!candidate) {
        continue
      }

      if (!bestHint || candidate.candidates.length < bestHint.candidates.length) {
        bestHint = candidate
      }
    }
  }

  return bestHint
}

export function noteContainsDigit(noteGrid, row, col, digit) {
  return noteGrid[row][col].includes(digit)
}

export function isNoteInvalid(board, row, col, digit) {
  return !isCandidateAllowed(board, row, col, digit)
}

export function countNotesWithDigit(noteGrid, digit) {
  let count = 0

  for (const row of noteGrid) {
    for (const notes of row) {
      if (notes.includes(digit)) {
        count += 1
      }
    }
  }

  return count
}
