import {
  ALL_DIGITS,
} from '../sudoku.logic.js'
import { COLOR_TAGS, DIFFICULTIES, THEME_OPTIONS, TOOL_OPTIONS } from '../sudoku.constants.js'

const COMPACT_TOOL_LABELS = {
  fill: 'Fill',
  center: 'Center',
  corner: 'Corner',
  color: 'Tag',
  erase: 'Erase',
}

export default function ControlDeck({
  difficulty,
  elapsedLabel,
  tool,
  activeDigit,
  activeColor,
  activeTheme,
  digitCounts,
  canUndo,
  canRedo,
  assistOpen,
  onDifficultyChange,
  onToolChange,
  onDigitToggle,
  onClearRail,
  onColorChange,
  onThemeChange,
  onUndo,
  onRedo,
  onToggleAssist,
  onNewPuzzle,
}) {
  return (
    <section className="control-deck" aria-label="Bottom control deck">
      <div className="deck-topline">
        <div className="deck-meta-cluster">
          <label className="deck-select">
            <span>Diff</span>
            <select
              value={difficulty}
              onChange={(event) => onDifficultyChange(event.target.value)}
            >
              {DIFFICULTIES.map((entry) => (
                <option key={entry.value} value={entry.value}>
                  {entry.label}
                </option>
              ))}
            </select>
          </label>

          <div className="theme-dots" role="radiogroup" aria-label="Theme accents">
            {THEME_OPTIONS.map((theme) => (
              <button
                key={theme.id}
                type="button"
                role="radio"
                data-theme-option={theme.id}
                aria-checked={activeTheme === theme.id}
                className={`theme-dot${activeTheme === theme.id ? ' is-active' : ''}`}
                onClick={() => onThemeChange(theme.id)}
                aria-label={theme.label}
                title={theme.label}
              />
            ))}
          </div>

          <span className="deck-time">{elapsedLabel}</span>
        </div>
        <div className="deck-utility-cluster" role="toolbar" aria-label="Session actions">
          <button
            type="button"
            className="utility-button"
            onClick={onUndo}
            disabled={!canUndo}
          >
            Undo
          </button>
          <button
            type="button"
            className="utility-button"
            onClick={onRedo}
            disabled={!canRedo}
          >
            Redo
          </button>
          <button
            type="button"
            className={`utility-button${assistOpen ? ' is-active' : ''}`}
            onClick={onToggleAssist}
          >
            Assist
          </button>
          <button
            type="button"
            className="utility-button utility-button--primary"
            onClick={onNewPuzzle}
          >
            New
          </button>
        </div>
      </div>

      <div className="deck-midline">
        <div className="tool-switcher compact" role="tablist" aria-label="Input tools">
          {TOOL_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              role="tab"
              aria-selected={tool === option.id}
              aria-label={`${option.label} tool`}
              className={`tool-button compact${tool === option.id ? ' is-active' : ''}`}
              onClick={() => onToolChange(option.id)}
            >
              <span>{COMPACT_TOOL_LABELS[option.id]}</span>
              <small>{option.shortcut}</small>
            </button>
          ))}
        </div>

        {tool === 'color' && (
          <div className="color-strip compact" role="toolbar" aria-label="Color tags">
            {COLOR_TAGS.map((tag) => (
              <button
                key={tag.id}
                type="button"
                className={`color-chip${activeColor === tag.id ? ' is-active' : ''}`}
                style={{ '--tag-tone': tag.tone }}
                aria-label={tag.label}
                onClick={() => onColorChange(tag.id)}
              />
            ))}
          </div>
        )}
      </div>

      <div className="number-rail compact" role="toolbar" aria-label="Digits and erase">
          {ALL_DIGITS.map((digit) => {
            const placed = digitCounts[digit]
            const remaining = 9 - placed

            return (
              <button
                key={digit}
                type="button"
                className={`rail-button${activeDigit === digit ? ' is-active' : ''}${
                  remaining === 0 ? ' is-complete' : ''
                }`}
                aria-label={`Digit ${digit}, ${remaining} remaining`}
                onClick={() => onDigitToggle(digit)}
              >
                <strong>{digit}</strong>
                <small>{remaining}</small>
              </button>
            )
          })}

          <button
            type="button"
            className={`rail-button clear-button${tool === 'erase' ? ' is-active' : ''}`}
            onClick={onClearRail}
          >
            <strong>Del</strong>
            <small>clear</small>
          </button>
      </div>
    </section>
  )
}
