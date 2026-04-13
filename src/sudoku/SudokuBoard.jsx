import { COLOR_TAGS } from '../sudoku.constants.js'
import {
  buildCompletedUnits,
  isNoteInvalid,
  noteContainsDigit,
  sameBox,
  splitCornerNotes,
} from '../sudoku.helpers.js'
import { ALL_DIGITS, isCandidateAllowed, makeCellKey } from '../sudoku.logic.js'

const COLOR_TONES = Object.fromEntries(
  COLOR_TAGS.map((tag) => [tag.id, tag.tone]),
)

export default function SudokuBoard({
  puzzle,
  selection,
  activeDigit,
  tool,
  assistEnabled,
  conflicts,
  showInvalidNotes,
  hintCellKey,
  recentCellKey,
  invalidPulseKey,
  onCellFocus,
  onCellPress,
  onCellKeyDown,
}) {
  const selectedValue = selection
    ? puzzle.board[selection.row][selection.col]
    : 0
  const lensDigit = activeDigit || (selectedValue !== 0 ? selectedValue : null)
  const completedUnits = buildCompletedUnits(puzzle.board, conflicts)

  return (
    <section className="board-module" aria-label="Sudoku board">
      <div className="board-frame">
        <div className="sudoku-board" role="grid" aria-label="Sudoku grid">
          {puzzle.board.map((rowValues, row) =>
            rowValues.map((cellValue, col) => {
              const cellKey = makeCellKey(row, col)
              const isSelected =
                selection?.row === row && selection?.col === col
              const isEditable = !puzzle.givens[row][col]
              const rowMatch = selection && selection.row === row && !isSelected
              const colMatch = selection && selection.col === col && !isSelected
              const boxMatch =
                selection &&
                sameBox(selection.row, selection.col, row, col) &&
                !isSelected &&
                !rowMatch &&
                !colMatch
              const digitMatch =
                lensDigit !== null && cellValue !== 0 && cellValue === lensDigit
              const centerMatch =
                lensDigit !== null &&
                noteContainsDigit(puzzle.centerNotes, row, col, lensDigit)
              const cornerMatch =
                lensDigit !== null &&
                noteContainsDigit(puzzle.cornerNotes, row, col, lensDigit)
              const compatibleTarget =
                assistEnabled &&
                activeDigit !== null &&
                isEditable &&
                cellValue === 0 &&
                (tool === 'fill'
                  ? isCandidateAllowed(puzzle.board, row, col, activeDigit)
                  : tool === 'center' || tool === 'corner')
              const completedUnit =
                completedUnits.rows.has(row) ||
                completedUnits.cols.has(col) ||
                completedUnits.boxes.has(
                  `${Math.floor(row / 3)}-${Math.floor(col / 3)}`,
                )
              const colorTag = puzzle.colorTags[row][col]
              const className = [
                'grid-cell',
                isEditable ? 'is-editable' : 'is-given',
                isSelected ? 'is-selected' : '',
                rowMatch || colMatch ? 'is-line-peer' : '',
                boxMatch ? 'is-box-peer' : '',
                digitMatch ? 'is-digit-match' : '',
                lensDigit !== null ? 'has-digit-lens' : '',
                centerMatch || cornerMatch ? 'has-note-match' : '',
                compatibleTarget ? 'is-compatible' : '',
                conflicts.has(cellKey) ? 'is-conflict' : '',
                hintCellKey === cellKey ? 'is-hint' : '',
                recentCellKey === cellKey ? 'is-recent' : '',
                invalidPulseKey === cellKey ? 'is-invalid-pulse' : '',
                completedUnit ? 'is-unit-complete' : '',
                colorTag ? 'has-tag' : '',
                (row + 1) % 3 === 0 && row !== 8 ? 'block-bottom' : '',
                (col + 1) % 3 === 0 && col !== 8 ? 'block-right' : '',
              ]
                .filter(Boolean)
                .join(' ')
              const cornerBuckets = splitCornerNotes(puzzle.cornerNotes[row][col])
              const tabIndex =
                isSelected || (!selection && row === 0 && col === 0) ? 0 : -1

              return (
                <button
                  key={cellKey}
                  type="button"
                  role="gridcell"
                  className={className}
                  data-cell-key={cellKey}
                  tabIndex={tabIndex}
                  aria-selected={isSelected}
                  aria-invalid={conflicts.has(cellKey)}
                  aria-label={`Row ${row + 1}, Column ${col + 1}${
                    cellValue !== 0 ? `, value ${cellValue}` : ', empty'
                  }`}
                  style={
                    colorTag
                      ? {
                          '--cell-tag': COLOR_TONES[colorTag],
                        }
                      : undefined
                  }
                  onFocus={() => onCellFocus(row, col)}
                  onClick={() => onCellPress(row, col)}
                  onKeyDown={(event) => onCellKeyDown(event, row, col)}
                >
                  {colorTag && <span className="cell-tag-chip" aria-hidden="true" />}

                  {cellValue !== 0 ? (
                    <span className="cell-value">{cellValue}</span>
                  ) : (
                    <>
                      <div className="corner-notes" aria-hidden="true">
                        {cornerBuckets.map((bucket, index) => (
                          <span key={`${cellKey}-corner-${index}`}>{bucket}</span>
                        ))}
                      </div>
                      <div className="center-notes" aria-hidden="true">
                        {ALL_DIGITS.map((digit) => {
                          const hasDigit = puzzle.centerNotes[row][col].includes(digit)
                          const invalid =
                            showInvalidNotes &&
                            hasDigit &&
                            isNoteInvalid(puzzle.board, row, col, digit)

                          return (
                            <span
                              key={`${cellKey}-center-${digit}`}
                              className={
                                hasDigit
                                  ? invalid
                                    ? 'is-invalid'
                                    : ''
                                  : 'is-empty'
                              }
                            >
                              {hasDigit ? digit : ''}
                            </span>
                          )
                        })}
                      </div>
                    </>
                  )}

                  {conflicts.has(cellKey) && (
                    <span className="cell-alert-mark" aria-hidden="true">
                      !
                    </span>
                  )}
                </button>
              )
            }),
          )}
        </div>
      </div>
      <p className="board-caption">
        Select a cell, pick a tool, then use the number rail or keyboard to work
        the grid.
      </p>
    </section>
  )
}
