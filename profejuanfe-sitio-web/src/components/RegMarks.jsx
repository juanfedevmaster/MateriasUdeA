const DEFAULT_CORNERS = ['tl', 'tr']

function RegMarks({ corners = DEFAULT_CORNERS }) {
  return (
    <>
      {corners.map((corner) => (
        <span key={corner} className={`reg-mark ${corner}`}></span>
      ))}
    </>
  )
}

export default RegMarks
