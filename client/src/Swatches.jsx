export default function Swatches({ label, palette, value, onChange }) {
  return (
    <details className="swatches" name="swatches">
      <summary aria-label={label + ' color'}>
        <span className="swatch" style={{ background: value }} />
      </summary>
      <div className="menu">
        {Object.entries(palette).map(([name, color]) => (
          <button key={name} aria-pressed={value === color}
            onClick={(e) => {
              onChange(color)
              e.target.closest('details').open = false
            }}>
            <span className="swatch" style={{ background: color }} />
            {name}
          </button>
        ))}
      </div>
    </details>
  )
}
