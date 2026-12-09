import { Link } from 'react-router-dom'

function BrandMark() {
  return (
    <Link to="/" className="brand">
      <span className="brand-mark home-mono">JF</span>
      <span className="home-mono">profejuanfe.dev</span>
    </Link>
  )
}

export default BrandMark
