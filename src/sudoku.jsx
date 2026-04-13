import {
  useEffect,
  useReducer,
  useRef,
  useState,
  useTransition,
} from 'react'
import AssistPanel from './sudoku/AssistPanel.jsx'
import ControlDeck from './sudoku/ControlDeck.jsx'
import SudokuBoard from './sudoku/SudokuBoard.jsx'
import {
  COLOR_TAGS,
  DIFFICULTIES,
  DEFAULT_COLOR_TAG,
  DEFAULT_DIFFICULTY,
  DEFAULT_THEME,
  DEFAULT_TOOL,
  THEME_OPTIONS,
  TOOL_OPTIONS,
} from './sudoku.constants.js'
import {
  clonePuzzleState,
  countFilledCells,
  countPlacedDigits,
  createGamePuzzle,
  findHintTarget,
  formatElapsedTime,
  isEditableCell,
  toggleDigitInList,
} from './sudoku.helpers.js'
import {
  GRID_SIZE,
  makeCellKey,
  validateConflicts,
} from './sudoku.logic.js'
import './sudoku.css'

function createHistoryState(difficulty) {
  return {
    present: createGamePuzzle(difficulty),
    past: [],
    future: [],
  }
}

function historyReducer(state, action) {
  switch (action.type) {
    case 'replace':
      return {
        present: action.payload,
        past: [],
        future: [],
      }
    case 'commit':
      return {
        present: action.payload,
        past: [...state.past.slice(-159), clonePuzzleState(state.present)],
        future: [],
      }
    case 'undo': {
      if (state.past.length === 0) {
        return state
      }

      const previous = state.past[state.past.length - 1]
      return {
        present: previous,
        past: state.past.slice(0, -1),
        future: [clonePuzzleState(state.present), ...state.future],
      }
    }
    case 'redo': {
      if (state.future.length === 0) {
        return state
      }

      const next = state.future[0]
      return {
        present: next,
        past: [...state.past, clonePuzzleState(state.present)],
        future: state.future.slice(1),
      }
    }
    default:
      return state
  }
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function getOptionLabel(options, id, fallback) {
  return options.find((option) => option.id === id || option.value === id)?.label ?? fallback
}

function getToolHint(tool) {
  return (
    TOOL_OPTIONS.find((option) => option.id === tool)?.hint ??
    'Board tool active.'
  )
}

function getColorLabel(colorId) {
  return COLOR_TAGS.find((color) => color.id === colorId)?.label ?? 'Tag'
}

export default function Sudoku() {
  const [difficulty, setDifficulty] = useState(DEFAULT_DIFFICULTY)
  const [theme, setTheme] = useState(DEFAULT_THEME)
  const [tool, setTool] = useState(DEFAULT_TOOL)
  const [activeDigit, setActiveDigit] = useState(null)
  const [activeColor, setActiveColor] = useState(DEFAULT_COLOR_TAG)
  const [selection, setSelection] = useState(null)
  const [showAssist, setShowAssist] = useState(false)
  const [showInvalidNotes, setShowInvalidNotes] = useState(false)
  const [hintCellKey, setHintCellKey] = useState(null)
  const [recentCellKey, setRecentCellKey] = useState(null)
  const [invalidPulseKey, setInvalidPulseKey] = useState(null)
  const [liveMessage, setLiveMessage] = useState('Medium puzzle ready.')
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [historyState, dispatchHistory] = useReducer(
    historyReducer,
    difficulty,
    createHistoryState,
  )
  const [isPending, startTransition] = useTransition()

  const invalidTimeoutRef = useRef(null)
  const recentTimeoutRef = useRef(null)

  const puzzle = historyState.present
  const conflicts = validateConflicts(puzzle.board)
  const filledCount = countFilledCells(puzzle.board)
  const digitCounts = countPlacedDigits(puzzle.board)
  const remainingCount = GRID_SIZE * GRID_SIZE - filledCount
  const isComplete = remainingCount === 0 && conflicts.size === 0
  const elapsedLabel = formatElapsedTime(elapsedSeconds)
  const assistEnabled = showAssist

  useEffect(() => {
    if (isComplete) {
      return undefined
    }

    const timerId = window.setInterval(() => {
      setElapsedSeconds((current) => current + 1)
    }, 1000)

    return () => window.clearInterval(timerId)
  }, [isComplete, historyState.present.givens])

  useEffect(
    () => () => {
      if (invalidTimeoutRef.current) {
        window.clearTimeout(invalidTimeoutRef.current)
      }

      if (recentTimeoutRef.current) {
        window.clearTimeout(recentTimeoutRef.current)
      }
    },
    [],
  )

  useEffect(() => {
    if (!recentCellKey) {
      return undefined
    }

    recentTimeoutRef.current = window.setTimeout(() => {
      setRecentCellKey(null)
    }, 360)

    return () => {
      if (recentTimeoutRef.current) {
        window.clearTimeout(recentTimeoutRef.current)
      }
    }
  }, [recentCellKey])

  useEffect(() => {
    if (!invalidPulseKey) {
      return undefined
    }

    invalidTimeoutRef.current = window.setTimeout(() => {
      setInvalidPulseKey(null)
    }, 260)

    return () => {
      if (invalidTimeoutRef.current) {
        window.clearTimeout(invalidTimeoutRef.current)
      }
    }
  }, [invalidPulseKey])

  function focusCell(row, col) {
    window.requestAnimationFrame(() => {
      const target = document.querySelector(`[data-cell-key="${makeCellKey(row, col)}"]`)
      if (target instanceof HTMLButtonElement) {
        target.focus()
      }
    })
  }

  function announce(message) {
    setLiveMessage(message)
  }

  function pulseInvalid(cellKey, message) {
    setInvalidPulseKey(cellKey)
    setLiveMessage(message)
  }

  function commitPuzzle(nextPuzzle, options = {}) {
    dispatchHistory({ type: 'commit', payload: nextPuzzle })
    setRecentCellKey(options.recentCellKey ?? null)
    setHintCellKey(options.hintCellKey ?? null)

    if (options.selection) {
      setSelection(options.selection)
    }

    if (options.message) {
      setLiveMessage(options.message)
    }
  }

  function handleNewPuzzle() {
    const nextDifficulty = difficulty

    startTransition(() => {
      dispatchHistory({
        type: 'replace',
        payload: createGamePuzzle(nextDifficulty),
      })
      setSelection(null)
      setTool(DEFAULT_TOOL)
      setActiveDigit(null)
      setHintCellKey(null)
      setRecentCellKey(null)
      setElapsedSeconds(0)
      setLiveMessage(
        `${getOptionLabel(DIFFICULTIES, nextDifficulty, nextDifficulty)} puzzle loaded.`,
      )
    })
  }

  function handleDifficultyChange(nextDifficulty) {
    setDifficulty(nextDifficulty)
    announce(
      `${getOptionLabel(
        DIFFICULTIES,
        nextDifficulty,
        nextDifficulty,
      )} armed. Generate a new puzzle to apply it.`,
    )
  }

  function handleThemeChange(nextTheme) {
    setTheme(nextTheme)
    announce(`${getOptionLabel(THEME_OPTIONS, nextTheme, 'Theme')} theme loaded.`)
  }

  function handleToolChange(nextTool) {
    setTool(nextTool)

    if (nextTool === 'erase') {
      setActiveDigit(null)
    }

    announce(getToolHint(nextTool))
  }

  function handleDigitToggle(digit) {
    setActiveDigit((current) => {
      const nextDigit = current === digit ? null : digit
      announce(
        nextDigit === null
          ? 'Digit lens cleared.'
          : `Digit ${nextDigit} armed. Tap cells to work the grid.`,
      )
      return nextDigit
    })
  }

  function handleClearRail() {
    setTool('erase')
    setActiveDigit(null)
    announce('Erase tool armed.')
  }

  function handleColorChange(colorId) {
    setActiveColor(colorId)
    announce(`${getColorLabel(colorId)} tag selected.`)
  }

  function handleUndo() {
    if (historyState.past.length === 0) {
      return
    }

    dispatchHistory({ type: 'undo' })
    setHintCellKey(null)
    setRecentCellKey(null)
    announce('Move undone.')
  }

  function handleRedo() {
    if (historyState.future.length === 0) {
      return
    }

    dispatchHistory({ type: 'redo' })
    setHintCellKey(null)
    setRecentCellKey(null)
    announce('Move restored.')
  }

  function handleToggleAssist() {
    setShowAssist((current) => {
      const next = !current
      if (!next) {
        setShowInvalidNotes(false)
        setHintCellKey(null)
      }
      announce(next ? 'Assist mode opened.' : 'Assist mode closed.')
      return next
    })
  }

  function applyToolToCell(row, col, options = {}) {
    const nextTool = options.tool ?? tool
    const digit = options.digit ?? activeDigit
    const cellKey = makeCellKey(row, col)
    const nextSelection = { row, col }

    if (hintCellKey && hintCellKey !== cellKey) {
      setHintCellKey(null)
    }

    if (nextTool === 'fill') {
      if (digit === null) {
        return false
      }

      if (!isEditableCell(puzzle, row, col)) {
        pulseInvalid(cellKey, 'Locked cells cannot be changed.')
        return false
      }

      const nextPuzzle = clonePuzzleState(puzzle)
      const currentValue = nextPuzzle.board[row][col]
      const nextValue = currentValue === digit ? 0 : digit

      if (currentValue === nextValue) {
        return false
      }

      nextPuzzle.board[row][col] = nextValue
      if (nextValue !== 0) {
        nextPuzzle.centerNotes[row][col] = []
        nextPuzzle.cornerNotes[row][col] = []
      }

      commitPuzzle(nextPuzzle, {
        selection: nextSelection,
        recentCellKey: cellKey,
        message:
          nextValue === 0
            ? `Cleared row ${row + 1}, column ${col + 1}.`
            : `Placed ${nextValue} at row ${row + 1}, column ${col + 1}.`,
      })
      return true
    }

    if (nextTool === 'center' || nextTool === 'corner') {
      if (digit === null) {
        return false
      }

      if (!isEditableCell(puzzle, row, col)) {
        pulseInvalid(cellKey, 'Locked cells do not accept notes.')
        return false
      }

      if (puzzle.board[row][col] !== 0) {
        pulseInvalid(cellKey, 'Erase a filled value before adding notes.')
        return false
      }

      const nextPuzzle = clonePuzzleState(puzzle)
      const targetGrid =
        nextTool === 'center' ? nextPuzzle.centerNotes : nextPuzzle.cornerNotes
      const alternateGrid =
        nextTool === 'center' ? nextPuzzle.cornerNotes : nextPuzzle.centerNotes
      const currentNotes = targetGrid[row][col]
      const nextNotes = toggleDigitInList(currentNotes, digit)

      if (
        nextNotes.length === currentNotes.length &&
        nextNotes.every((value, index) => value === currentNotes[index])
      ) {
        return false
      }

      targetGrid[row][col] = nextNotes
      alternateGrid[row][col] = alternateGrid[row][col].filter(
        (value) => value !== digit,
      )

      commitPuzzle(nextPuzzle, {
        selection: nextSelection,
        recentCellKey: cellKey,
        message: `${
          nextTool === 'center' ? 'Center' : 'Corner'
        } note ${nextNotes.includes(digit) ? 'added' : 'removed'} for ${digit}.`,
      })
      return true
    }

    if (nextTool === 'color') {
      const nextPuzzle = clonePuzzleState(puzzle)
      nextPuzzle.colorTags[row][col] =
        nextPuzzle.colorTags[row][col] === activeColor ? null : activeColor

      commitPuzzle(nextPuzzle, {
        selection: nextSelection,
        recentCellKey: cellKey,
        message:
          nextPuzzle.colorTags[row][col] === null
            ? `Removed color tag from row ${row + 1}, column ${col + 1}.`
            : `${getColorLabel(activeColor)} tag applied.`,
      })
      return true
    }

    if (nextTool === 'erase') {
      const nextPuzzle = clonePuzzleState(puzzle)
      let changed = false
      let message = 'Nothing to erase in that cell.'

      if (isEditableCell(puzzle, row, col) && nextPuzzle.board[row][col] !== 0) {
        nextPuzzle.board[row][col] = 0
        changed = true
        message = `Value cleared at row ${row + 1}, column ${col + 1}.`
      } else if (
        nextPuzzle.centerNotes[row][col].length > 0 ||
        nextPuzzle.cornerNotes[row][col].length > 0
      ) {
        nextPuzzle.centerNotes[row][col] = []
        nextPuzzle.cornerNotes[row][col] = []
        changed = true
        message = `Notes cleared at row ${row + 1}, column ${col + 1}.`
      } else if (nextPuzzle.colorTags[row][col] !== null) {
        nextPuzzle.colorTags[row][col] = null
        changed = true
        message = `Tag cleared at row ${row + 1}, column ${col + 1}.`
      }

      if (!changed) {
        pulseInvalid(cellKey, message)
        return false
      }

      commitPuzzle(nextPuzzle, {
        selection: nextSelection,
        recentCellKey: cellKey,
        message,
      })
      return true
    }

    return false
  }

  function handleCellFocus(row, col) {
    const cellKey = makeCellKey(row, col)
    setSelection({ row, col })

    if (hintCellKey && hintCellKey !== cellKey) {
      setHintCellKey(null)
    }
  }

  function handleCellPress(row, col) {
    handleCellFocus(row, col)

    if (tool === 'color' || tool === 'erase') {
      applyToolToCell(row, col)
      return
    }

    if (activeDigit !== null) {
      applyToolToCell(row, col)
    }
  }

  function handleHint() {
    if (!showAssist) {
      return
    }

    const hint = findHintTarget(puzzle, selection)
    if (!hint) {
      announce('The current grid already matches the solution.')
      return
    }

    const hintKey = makeCellKey(hint.row, hint.col)
    setSelection({ row: hint.row, col: hint.col })
    setHintCellKey(hintKey)
    setActiveDigit(hint.digit)
    announce(
      hint.candidates.length === 1
        ? `Single candidate: ${hint.digit} at row ${hint.row + 1}, column ${hint.col + 1}.`
        : `Hint ready at row ${hint.row + 1}, column ${hint.col + 1}. Correct digit: ${hint.digit}.`,
    )
    focusCell(hint.row, hint.col)
  }

  function handleReveal() {
    if (!showAssist) {
      return
    }

    const hint = findHintTarget(puzzle, selection)
    if (!hint) {
      announce('No reveal needed. The grid is already resolved.')
      return
    }

    const nextPuzzle = clonePuzzleState(puzzle)
    nextPuzzle.board[hint.row][hint.col] = hint.digit
    nextPuzzle.centerNotes[hint.row][hint.col] = []
    nextPuzzle.cornerNotes[hint.row][hint.col] = []

    commitPuzzle(nextPuzzle, {
      selection: { row: hint.row, col: hint.col },
      recentCellKey: makeCellKey(hint.row, hint.col),
      message: `Revealed ${hint.digit} at row ${hint.row + 1}, column ${hint.col + 1}.`,
    })
    focusCell(hint.row, hint.col)
  }

  function handleCellKeyDown(event, row, col) {
    const cellKey = makeCellKey(row, col)

    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
      event.preventDefault()
      if (event.shiftKey) {
        handleRedo()
      } else {
        handleUndo()
      }
      return
    }

    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'y') {
      event.preventDefault()
      handleRedo()
      return
    }

    const movements = {
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
    }

    if (event.key in movements) {
      event.preventDefault()
      const [rowShift, colShift] = movements[event.key]
      const nextRow = clamp(row + rowShift, 0, GRID_SIZE - 1)
      const nextCol = clamp(col + colShift, 0, GRID_SIZE - 1)
      setSelection({ row: nextRow, col: nextCol })
      focusCell(nextRow, nextCol)
      return
    }

    const lowerKey = event.key.toLowerCase()
    const toolShortcutMap = {
      f: 'fill',
      c: 'center',
      x: 'corner',
      v: 'color',
      e: 'erase',
    }

    if (lowerKey in toolShortcutMap) {
      event.preventDefault()
      handleToolChange(toolShortcutMap[lowerKey])
      return
    }

    if (/^[1-9]$/.test(event.key)) {
      event.preventDefault()
      const digit = Number(event.key)
      setActiveDigit(digit)

      if (tool === 'fill' || tool === 'center' || tool === 'corner') {
        applyToolToCell(row, col, { digit })
      } else {
        announce(`Digit ${digit} armed as a board lens.`)
      }
      return
    }

    if (
      event.key === 'Backspace' ||
      event.key === 'Delete' ||
      event.key === '0'
    ) {
      event.preventDefault()
      applyToolToCell(row, col, { tool: 'erase' })
      return
    }

    if (event.key === 'Escape') {
      event.preventDefault()
      setActiveDigit(null)
      setHintCellKey(null)
      announce('Selection lens cleared.')
      return
    }

    if (
      event.key.length === 1 &&
      !event.altKey &&
      !event.ctrlKey &&
      !event.metaKey
    ) {
      event.preventDefault()
      pulseInvalid(cellKey, 'Unsupported key. Use digits, tools, or arrows.')
    }
  }

  return (
    <main
      className={`sudoku-app${isComplete ? ' is-complete' : ''}`}
      data-theme={theme}
      data-mode={showAssist ? 'assist' : 'classic'}
    >
      <div className="sudoku-shell">
        <section className="play-stage">
          <SudokuBoard
            puzzle={puzzle}
            selection={selection}
            activeDigit={activeDigit}
            tool={tool}
            assistEnabled={assistEnabled}
            conflicts={conflicts}
            showInvalidNotes={showInvalidNotes}
            hintCellKey={hintCellKey}
            recentCellKey={recentCellKey}
            invalidPulseKey={invalidPulseKey}
            onCellFocus={handleCellFocus}
            onCellPress={handleCellPress}
            onCellKeyDown={handleCellKeyDown}
          />

          <AssistPanel
            open={showAssist}
            showInvalidNotes={showInvalidNotes}
            onHint={handleHint}
            onReveal={handleReveal}
            onToggleInvalidNotes={setShowInvalidNotes}
          />
        </section>

        <ControlDeck
          difficulty={difficulty}
          elapsedLabel={elapsedLabel}
          tool={tool}
          activeDigit={activeDigit}
          activeColor={activeColor}
          activeTheme={theme}
          digitCounts={digitCounts}
          canUndo={historyState.past.length > 0}
          canRedo={historyState.future.length > 0}
          assistOpen={showAssist}
          onDifficultyChange={handleDifficultyChange}
          onToolChange={handleToolChange}
          onDigitToggle={handleDigitToggle}
          onClearRail={handleClearRail}
          onColorChange={handleColorChange}
          onThemeChange={handleThemeChange}
          onUndo={handleUndo}
          onRedo={handleRedo}
          onToggleAssist={handleToggleAssist}
          onNewPuzzle={handleNewPuzzle}
        />
      </div>

      <p className="sr-only" aria-live="polite">
        {isPending
          ? 'Generating new puzzle.'
          : isComplete
            ? 'Puzzle complete.'
            : liveMessage}
      </p>
    </main>
  )
}
