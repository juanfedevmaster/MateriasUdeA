import { BrowserRouter, Navigate, Routes, Route } from 'react-router-dom'
import Course from './pages/Course.jsx'
import Home from './pages/Home.jsx'
import IndexHtmlRedirect from './pages/IndexHtmlRedirect.jsx'
import Profile from './pages/Profile.jsx'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/index.html" element={<IndexHtmlRedirect />} />
        <Route path="/perfil-del-profesor/" element={<Profile />} />
        <Route path="/perfil-del-profesor/index.html" element={<IndexHtmlRedirect />} />
        <Route path="/:curso/" element={<Course />} />
        <Route path="/:curso/index.html" element={<IndexHtmlRedirect />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
