import { Navigate, useLocation } from 'react-router-dom'

function IndexHtmlRedirect() {
  const location = useLocation()
  const to = location.pathname.replace(/index\.html$/, '')
  return <Navigate to={to} replace />
}

export default IndexHtmlRedirect
