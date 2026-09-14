import { useState } from 'react'
import { Link } from 'react-router-dom'
import * as recuperacionService from '../services/recuperacionService'
import { mensajeError, validarContrasena } from '../lib/errores'
import CampoContrasena from '../components/CampoContrasena'

function RecuperarContrasena() {
  const [usuario, setUsuario] = useState('')
  const [codigo, setCodigo] = useState('')
  const [nuevaContrasena, setNuevaContrasena] = useState('')
  const [confirmar, setConfirmar] = useState('')
  const [paso, setPaso] = useState(1)
  const [error, setError] = useState('')
  const [errorContrasena, setErrorContrasena] = useState('')
  const [errorConfirmar, setErrorConfirmar] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [cargando, setCargando] = useState(false)

  const solicitar = async (e) => {
    e.preventDefault()
    setError('')
    setMensaje('')
    setCargando(true)
    try {
      const resp = await recuperacionService.solicitarCodigo(usuario)
      setMensaje(resp.mensaje)
      setPaso(2)
    } catch (err) {
      setError(mensajeError(err))
    } finally {
      setCargando(false)
    }
  }

  const restablecer = async (e) => {
    e.preventDefault()
    setError('')
    setMensaje('')
    setErrorContrasena('')
    setErrorConfirmar('')
    if (nuevaContrasena !== confirmar) {
      setErrorContrasena('')
      setErrorConfirmar('Las contrasenas no coinciden')
      setError('Las contrasenas no coinciden')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    const errorPassword = validarContrasena(nuevaContrasena)
    if (errorPassword) {
      setErrorContrasena(errorPassword)
      setErrorConfirmar('')
      setError(errorPassword)
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    setErrorContrasena('')
    setErrorConfirmar('')
    setCargando(true)
    try {
      await recuperacionService.restablecerContrasena(usuario, codigo, nuevaContrasena)
      setMensaje('Contrasena restablecida correctamente. Ya puedes iniciar sesion.')
    } catch (err) {
      setError(mensajeError(err))
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="card auth-card">
        <div className="auth-logo">
          <Link to="/" className="auth-logo-enlace">
            <img src="/logo.jpg" alt="ObrasAir" className="auth-logo-img" />
          </Link>
          <h1>Recuperar contrasena</h1>
          <p className="subtitulo">
            Se enviara un codigo de recuperacion al correo con el que te registraste.
          </p>
        </div>

        {error && <p className="error">{error}</p>}
        {mensaje && <p className="exito">{mensaje}</p>}

        {paso === 1 ? (
          <form onSubmit={solicitar}>
            <label className="campo-auth">
<span>Correo con el que te registraste <span className="requerido">*</span></span>
              <div className="input-icono">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="m3 7 9 6 9-6" />
                </svg>
                <input
                  type="email"
                  value={usuario}
                  onChange={(e) => setUsuario(e.target.value)}
                  required
                />
              </div>
            </label>
            <button type="submit" className="btn btn-primary" disabled={cargando}>
              {cargando ? 'Enviando...' : 'Enviar codigo'}
            </button>
          </form>
        ) : (
          <form onSubmit={restablecer}>
            <label className="campo-auth">
              Correo con el que te registraste
              <div className="input-icono">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="m3 7 9 6 9-6" />
                </svg>
                <input type="email" value={usuario} disabled />
              </div>
            </label>
            <label className="campo-auth">
<span>Codigo de verificacion <span className="requerido">*</span></span>
              <div className="input-icono">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="M7 11v2M11 11v2M16 10v3" />
                </svg>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={codigo}
                  onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ''))}
                  required
                />
              </div>
            </label>
            <CampoContrasena
              etiqueta="Nueva contrasena"
              valor={nuevaContrasena}
              autoCompletar="new-password"
              requerido
              mensajeError={errorContrasena}
              cambio={(e) => {
                const valorNuevo = e.target.value
                setNuevaContrasena(valorNuevo)
                if (errorContrasena && !validarContrasena(valorNuevo)) {
                  setErrorContrasena('')
                }
              }}
            />
            <CampoContrasena
              etiqueta="Confirmar contrasena"
              valor={confirmar}
              autoCompletar="new-password"
              requerido
              mensajeError={errorConfirmar}
              cambio={(e) => {
                const valorNuevo = e.target.value
                setConfirmar(valorNuevo)
                if (errorConfirmar && valorNuevo === nuevaContrasena) {
                  setErrorConfirmar('')
                }
              }}
            />
            <button type="submit" className="btn btn-primary" disabled={cargando}>
              {cargando ? 'Restableciendo...' : 'Restablecer contrasena'}
            </button>
          </form>
        )}

        <div className="auth-divisor" />

        <div className="auth-enlaces">
          <p className="enlace">
            <Link to="/login">Volver al inicio de sesion</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default RecuperarContrasena