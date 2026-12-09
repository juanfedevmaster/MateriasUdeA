/**
 * TitleBlock — bloque de metadatos "plano técnico".
 *
 * Props:
 *   cells: Array<{ label: string, value: string }>
 *     Cada elemento genera una celda. Pasar 2 celdas para FreeTech,
 *     4 celdas para cursos UdeA. Las celdas con valor undefined se omiten.
 */
function TitleBlock({ cells = [] }) {
  const visibleCells = cells.filter((c) => c.value !== undefined && c.value !== null)

  return (
    <div className="title-block home-mono">
      {visibleCells.map((cell) => (
        <div key={cell.label}>
          <div className="tb-label">{cell.label}</div>
          <div className="tb-value">{cell.value}</div>
        </div>
      ))}
    </div>
  )
}

export default TitleBlock
