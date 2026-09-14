import { useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Modal from './Modal'

const etiquetaRol = {
  aspirante: 'Aspirante',
  empresa: 'Empresa',
  admin: 'Administrador',
}

function Navbar() {
  const { user, logout, isAspirante, isEmpresa, isAdmin } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [confirmandoSalir, setConfirmandoSalir] = useState(false)

  const enPaginaAuth =
    location.pathname === '/login' ||
    location.pathname === '/registro' ||
    location.pathname === '/recuperar'

  if (enPaginaAuth) return null

  const salir = () => {
    setConfirmandoSalir(false)
    logout()
    sessionStorage.setItem('sesionCerrada', 'true')
    setTimeout(() => navigate('/'), 0)
  }

  if (!user) {
    return (
      <nav className="navbar">
        <div className="navbar-brand">
          <NavLink to="/" className="logo logo-enlace">
            <img src="/logo.jpg" alt="ObrasAir" className="logo-img" />
            ObrasAir
          </NavLink>
        </div>
        <div className="navbar-links">
          <NavLink to="/login">Iniciar sesion</NavLink>
          <NavLink to="/registro">Registrarse</NavLink>
        </div>
      </nav>
    )
  }

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <NavLink to="/" className="logo logo-enlace">
          <img src="/logo.jpg" alt="ObrasAir" className="logo-img" />
          ObrasAir
        </NavLink>
        <span className="navbar-usuario">
          {user.nombrePerfil} · {etiquetaRol[user.tipoRol]}
        </span>
      </div>
      <div className="navbar-links">
        {isAspirante && (
          <>
            <NavLink to="/aspirante/ofertas">Ofertas</NavLink>
            <NavLink to="/aspirante/postulaciones">Mis postulaciones</NavLink>
            <NavLink to="/perfil">Mi perfil</NavLink>
          </>
        )}
        {isEmpresa && (
          <>
            <NavLink to="/empresa" end>
              Mis ofertas
            </NavLink>
            <NavLink to="/empresa/postulaciones">Postulaciones</NavLink>
            <NavLink to="/perfil">Mi empresa</NavLink>
          </>
        )}
        {isAdmin && (
          <>
            <NavLink to="/admin">Usuarios</NavLink>
            <NavLink to="/admin/ofertas">Ofertas</NavLink>
            <NavLink to="/perfil">Mi perfil</NavLink>
          </>
        )}
        <button
          type="button"
          className="btn btn-link"
          onClick={() => setConfirmandoSalir(true)}
        >
          Salir
        </button>
      </div>
      <Modal
        abierto={confirmandoSalir}
        titulo="Cerrar sesion"
        mensaje="Seguro que deseas cerrar sesion?"
        textoConfirmar="Si, cerrar sesion"
        textoCancelar="Cancelar"
        onConfirmar={salir}
        onCancelar={() => setConfirmandoSalir(false)}
      />
    </nav>
  )
}

export default Navbar