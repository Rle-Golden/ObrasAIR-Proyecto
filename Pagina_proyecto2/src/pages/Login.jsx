import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { mensajeError } from '../lib/errores'
import CampoContrasena from '../components/CampoContrasena'

function Login() {
  const { login, isAuthenticated, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState(() => ({
    usuario: location.state?.usuario ?? '',
    contrasena: location.state?.contrasena ?? '',
  }))
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)
  const registrado = location.state?.registrado

  useEffect(() => {
    if (registrado) {
      window.history.replaceState({}, '', window.location.pathname + window.location.search)
    }
  }, [registrado])

  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }

  const enviar = async (e) => {
    e.preventDefault()
    setError('')
    setCargando(true)
    try {
      await login(form.usuario, form.contrasena)
      navigate(`/${user?.tipoRol === 'admin' ? 'admin' : ''}`)
    } catch (err) {
      setError(mensajeError(err))
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="auth-page">
      <form className="card auth-card" onSubmit={enviar} autoComplete="off">
        <div className="auth-logo">
          <Link to="/" className="auth-logo-enlace">
            <img src="/logo.jpg" alt="ObrasAir" className="auth-logo-img" />
          </Link>
          <h1>Bienvenido</h1>
          <p className="subtitulo">
            Inicia sesion para acceder a tu cuenta ObrasAir
          </p>
        </div>

        <label className="campo-auth">
          <span>
            Correo
            <span className="requerido"> *</span>
          </span>
          <div className="input-icono">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            <input
              type="email"
              autoComplete="off"
              placeholder="Tu correo"
              value={form.usuario}
              onChange={(e) => setForm({ ...form, usuario: e.target.value })}
              required
            />
          </div>
        </label>

        <CampoContrasena
          etiqueta="Contrasena"
          valor={form.contrasena}
          autoCompletar="current-password"
          placeholder="Tu contrasena"
          requerido
          cambio={(e) => setForm({ ...form, contrasena: e.target.value })}
        />

        {registrado && (
          <p className="exito">Registro exitoso. Inicia sesion con tu correo.</p>
        )}

        {error && <p className="error">{error}</p>}

        <button type="submit" className="btn btn-primary" disabled={cargando}>
          {cargando ? 'Ingresando...' : 'Ingresar'}
        </button>

        <div className="auth-divisor" />

        <div className="auth-enlaces">
          <p className="enlace">
            <Link to="/registro">No tienes cuenta? Registrate aqui</Link>
          </p>
          <p className="enlace">
            <Link to="/recuperar">Olvidaste tu contrasena?</Link>
          </p>
        </div>
      </form>
    </div>
  )
}

export default Login