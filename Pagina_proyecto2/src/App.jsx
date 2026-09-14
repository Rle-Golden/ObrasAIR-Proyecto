import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import Registro from './pages/Registro'
import RecuperarContrasena from './pages/RecuperarContrasena'
import Inicio from './pages/Inicio'
import AspiranteOfertas from './pages/AspiranteOfertas'
import MisPostulaciones from './pages/MisPostulaciones'
import EmpresaOfertas from './pages/EmpresaOfertas'
import PostulacionesEmpresa from './pages/PostulacionesEmpresa'
import AdminDashboard from './pages/AdminDashboard'
import OfertasAdmin from './pages/OfertasAdmin'
import Perfil from './pages/Perfil'
import './App.css'

function Home() {
  const { user, isAuthenticated } = useAuth()

  if (!isAuthenticated) return <Inicio />
  if (user.tipoRol === 'admin') return <Navigate to="/admin" replace />
  if (user.tipoRol === 'empresa') return <Navigate to="/empresa" replace />
  return <Navigate to="/aspirante/ofertas" replace />
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <main className="main">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/registro" element={<Registro />} />
            <Route path="/recuperar" element={<RecuperarContrasena />} />

            <Route element={<ProtectedRoute rol="aspirante" />}>
              <Route path="/aspirante/ofertas" element={<AspiranteOfertas />} />
              <Route path="/aspirante/postulaciones" element={<MisPostulaciones />} />
            </Route>

            <Route element={<ProtectedRoute rol="empresa" />}>
              <Route path="/empresa" element={<EmpresaOfertas />} />
              <Route path="/empresa/postulaciones" element={<PostulacionesEmpresa />} />
            </Route>

            <Route element={<ProtectedRoute rol="admin" />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/ofertas" element={<OfertasAdmin />} />
            </Route>

            <Route element={<ProtectedRoute />}>
              <Route path="/perfil" element={<Perfil />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer />
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App