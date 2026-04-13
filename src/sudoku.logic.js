export const GRID_SIZE = 9
export const BOX_SIZE = 3
export const ALL_DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9]

const DIFFICULTY_CLUES = {
  easy: 40,
  medium: 34,
  hard: 28,
}

function createEmptyBoard() {
  return Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(0))
}

export function cloneBoard(board) {
  return board.map((row) => [...row])
}

export function makeCellKey(row, col) {
  return `${row}-${col}`
}

function shuffle(array) {
  const copy = [...array]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function isPlacementValid(board, row, col, value) {
  for (let i = 0; i < GRID_SIZE; i += 1) {
    if (board[row][i] === value || board[i][col] === value) {
      return false
    }
  }

  const boxRowStart = Math.floor(row / BOX_SIZE) * BOX_SIZE
  const boxColStart = Math.floor(col / BOX_SIZE) * BOX_SIZE

  for (let r = boxRowStart; r < boxRowStart + BOX_SIZE; r += 1) {
    for (let c = boxColStart; c < boxColStart + BOX_SIZE; c += 1) {
      if (board[r][c] === value) {
        return false
      }
    }
  }

  return true
}

export function isCandidateAllowed(board, row, col, value) {
  for (let i = 0; i < GRID_SIZE; i += 1) {
    if (i !== col && board[row][i] === value) {
      return false
    }

    if (i !== row && board[i][col] === value) {
      return false
    }
  }

  const boxRowStart = Math.floor(row / BOX_SIZE) * BOX_SIZE
  const boxColStart = Math.floor(col / BOX_SIZE) * BOX_SIZE

  for (let r = boxRowStart; r < boxRowStart + BOX_SIZE; r += 1) {
    for (let c = boxColStart; c < boxColStart + BOX_SIZE; c += 1) {
      if (r === row && c === col) {
        continue
      }

      if (board[r][c] === value) {
        return false
      }
    }
  }

  return true
}

function fillBoard(board, index = 0) {
  if (index === GRID_SIZE * GRID_SIZE) {
    return true
  }

  const row = Math.floor(index / GRID_SIZE)
  const col = index % GRID_SIZE

  if (board[row][col] !== 0) {
    return fillBoard(board, index + 1)
  }

  const candidates = shuffle(ALL_DIGITS)
  for (const value of candidates) {
    if (!isPlacementValid(board, row, col, value)) {
      continue
    }

    board[row][col] = value

    if (fillBoard(board, index + 1)) {
      return true
    }

    board[row][col] = 0
  }

  return false
}

function generateSolvedBoard() {
  const board = createEmptyBoard()
  fillBoard(board)
  return board
}

function findNextEmpty(board) {
  for (let row = 0; row < GRID_SIZE; row += 1) {
    for (let col = 0; col < GRID_SIZE; col += 1) {
      if (board[row][col] === 0) {
        return [row, col]
      }
    }
  }

  return null
}

function countSolutions(board, limit = 2) {
  const emptyCell = findNextEmpty(board)
  if (!emptyCell) {
    return 1
  }

  const [row, col] = emptyCell
  let solutions = 0

  for (const value of ALL_DIGITS) {
    if (!isPlacementValid(board, row, col, value)) {
      continue
    }

    board[row][col] = value
    solutions += countSolutions(board, limit)
    board[row][col] = 0

    if (solutions >= limit) {
      return solutions
    }
  }

  return solutions
}

function countClues(board) {
  return board.flat().filter((value) => value !== 0).length
}

function tryCarveUniquePuzzle(solvedBoard, targetClues) {
  const puzzle = cloneBoard(solvedBoard)
  let clueCount = GRID_SIZE * GRID_SIZE
  const positions = shuffle(
    Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, index) => index),
  )

  for (const position of positions) {
    if (clueCount <= targetClues) {
      break
    }

    const row = Math.floor(position / GRID_SIZE)
    const col = position % GRID_SIZE
    if (puzzle[row][col] === 0) {
      continue
    }

    const backup = puzzle[row][col]
    puzzle[row][col] = 0

    const candidate = cloneBoard(puzzle)
    if (countSolutions(candidate, 2) !== 1) {
      puzzle[row][col] = backup
    } else {
      clueCount -= 1
    }
  }

  return puzzle
}

function getTargetClues(difficulty) {
  return DIFFICULTY_CLUES[difficulty] ?? DIFFICULTY_CLUES.medium
}

export function createPuzzle(difficulty = 'medium') {
  const targetClues = getTargetClues(difficulty)
  const maxAttempts = 200

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const solvedBoard = generateSolvedBoard()
    const puzzleBoard = tryCarveUniquePuzzle(solvedBoard, targetClues)

    if (countClues(puzzleBoard) !== targetClues) {
      continue
    }

    const givens = puzzleBoard.map((row) => row.map((value) => value !== 0))
    return {
      board: cloneBoard(puzzleBoard),
      givens,
      solution: cloneBoard(solvedBoard),
    }
  }

  throw new Error('Failed to create a unique Sudoku puzzle for the difficulty.')
}

export function validateConflicts(board) {
  const conflicts = new Set()

  for (let row = 0; row < GRID_SIZE; row += 1) {
    const positionsByValue = new Map()
    for (let col = 0; col < GRID_SIZE; col += 1) {
      const value = board[row][col]
      if (value === 0) {
        continue
      }

      if (!positionsByValue.has(value)) {
        positionsByValue.set(value, [])
      }
      positionsByValue.get(value).push([row, col])
    }

    positionsByValue.forEach((positions) => {
      if (positions.length < 2) {
        return
      }
      positions.forEach(([r, c]) => conflicts.add(makeCellKey(r, c)))
    })
  }

  for (let col = 0; col < GRID_SIZE; col += 1) {
    const positionsByValue = new Map()
    for (let row = 0; row < GRID_SIZE; row += 1) {
      const value = board[row][col]
      if (value === 0) {
        continue
      }

      if (!positionsByValue.has(value)) {
        positionsByValue.set(value, [])
      }
      positionsByValue.get(value).push([row, col])
    }

    positionsByValue.forEach((positions) => {
      if (positions.length < 2) {
        return
      }
      positions.forEach(([r, c]) => conflicts.add(makeCellKey(r, c)))
    })
  }

  for (let boxRow = 0; boxRow < GRID_SIZE; boxRow += BOX_SIZE) {
    for (let boxCol = 0; boxCol < GRID_SIZE; boxCol += BOX_SIZE) {
      const positionsByValue = new Map()

      for (let row = boxRow; row < boxRow + BOX_SIZE; row += 1) {
        for (let col = boxCol; col < boxCol + BOX_SIZE; col += 1) {
          const value = board[row][col]
          if (value === 0) {
            continue
          }

          if (!positionsByValue.has(value)) {
            positionsByValue.set(value, [])
          }
          positionsByValue.get(value).push([row, col])
        }
      }

      positionsByValue.forEach((positions) => {
        if (positions.length < 2) {
          return
        }
        positions.forEach(([r, c]) => conflicts.add(makeCellKey(r, c)))
      })
    }
  }

  return conflicts
}
