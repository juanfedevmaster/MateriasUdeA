/**
 * CourseFilter — input controlado de búsqueda de sesiones.
 *
 * Props:
 *   value: string — término actual de búsqueda
 *   onChange: (query: string) => void — callback al cambiar el input
 *   onClear: () => void — callback al limpiar la búsqueda
 */
function CourseFilter({ value, onChange, onClear }) {
  return (
    <div className="course-filter">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="11" cy="11" r="7" />
        <path d="M21 21l-4.35-4.35" />
      </svg>
      <input
        type="search"
        className="course-filter-input"
        placeholder="Buscar por título o tema…"
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <button
        className={`course-filter-clear${value.length > 0 ? ' visible' : ''}`}
        type="button"
        title="Limpiar búsqueda"
        aria-label="Limpiar búsqueda"
        onClick={onClear}
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M18 6L6 18M6 6l12 12" />
        </svg>
      </button>
    </div>
  )
}

export default CourseFilter
