import { DIFFICULTIES, MODE_OPTIONS } from '../sudoku.constants.js'

export default function GameHeader({
  difficulty,
  mode,
  themeLabel,
  elapsedLabel,
  clueCount,
  filledCount,
  remainingCount,
  conflictCount,
  isComplete,
  onDifficultyChange,
  onModeChange,
}) {
  return (
    <header className="game-header">
      <div className="hero-copy">
        <p className="hero-kicker">Retro Console Sudoku</p>
        <h1>Locked-In Grid</h1>
        <p className="hero-text">
          Board-first Sudoku with tactile tools, annotation layers, and a
          focused control deck built for deliberate solving.
        </p>
      </div>

      <div className="top-summary">
        <span className="summary-chip">{elapsedLabel}</span>
        <span className="summary-chip">Theme: {themeLabel}</span>
        <span className="summary-chip">{clueCount} givens</span>
        <span
          className={`summary-chip status${
            isComplete
              ? ' is-complete'
              : conflictCount > 0
                ? ' is-alert'
                : ' is-clear'
          }`}
        >
          {isComplete
            ? 'Puzzle complete'
            : conflictCount > 0
              ? `${conflictCount} conflicts`
              : `${remainingCount} open`}
        </span>
      </div>

      <div className="header-controls">
        <div className="mode-rail" role="tablist" aria-label="Play modes">
          {MODE_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              role="tab"
              aria-selected={mode === option.id}
              className={`mode-pill${mode === option.id ? ' is-active' : ''}`}
              onClick={() => onModeChange(option.id)}
            >
              <span>{option.label}</span>
              <small>{option.hint}</small>
            </button>
          ))}
        </div>

        <label className="difficulty-select">
          <span>Difficulty</span>
          <select
            value={difficulty}
            onChange={(event) => onDifficultyChange(event.target.value)}
          >
            {DIFFICULTIES.map((entry) => (
              <option key={entry.value} value={entry.value}>
                {entry.label} / {entry.clues} clues
              </option>
            ))}
          </select>
        </label>

        <div className="progress-cluster" aria-label="Puzzle progress">
          <span>{filledCount}/81 solved</span>
          <span>{remainingCount} remaining</span>
        </div>
      </div>
    </header>
  )
}
