export default function AssistPanel({
  open,
  showInvalidNotes,
  onHint,
  onReveal,
  onToggleInvalidNotes,
}) {
  return (
    <aside className={`assist-panel${open ? ' is-open' : ''}`}>
      <div className="assist-header">
        <div>
          <p className="assist-kicker">Assist Layer</p>
          <h2>Support Tools</h2>
        </div>
        <span className="assist-mode">On Demand</span>
      </div>

      <div className="assist-section">
        <p className="assist-label">Recovery</p>
        <div className="assist-actions">
          <button type="button" onClick={onHint}>
            Hint
          </button>
          <button type="button" onClick={onReveal}>
            Reveal One Cell
          </button>
        </div>
      </div>

      <div className="assist-section">
        <p className="assist-label">Note Validation</p>
        <label className="toggle-line">
          <input
            type="checkbox"
            checked={showInvalidNotes}
            onChange={(event) => onToggleInvalidNotes(event.target.checked)}
          />
          <span>Show invalid notes</span>
        </label>
      </div>
    </aside>
  )
}
