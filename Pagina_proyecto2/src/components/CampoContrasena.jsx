import { useState } from 'react'

function CampoContrasena({
  etiqueta,
  valor,
  cambio,
  requerido = false,
  placeholder,
  autoCompletar,
  deshabilitado = false,
  mensajeError,
  id,
  invalido = false,
  textoAyuda,
}) {
  const [visible, setVisible] = useState(false)
  const error = Boolean(mensajeError) || invalido

  const campo = (
    <div className={`input-icono input-contra${error ? ' input-error' : ''}`}>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="11" width="18" height="11" rx="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </svg>
      <input
        type={visible ? 'text' : 'password'}
        value={valor}
        onChange={cambio}
        required={requerido}
        placeholder={placeholder}
        autoComplete={autoCompletar}
        disabled={deshabilitado}
      />
      <button
        type="button"
        className="ojo-contra"
        title={visible ? 'Ocultar contrasena' : 'Mostrar contrasena'}
        aria-label={visible ? 'Ocultar contrasena' : 'Mostrar contrasena'}
        onClick={() => setVisible((prev) => !prev)}
      >
        {visible ? (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
            <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
            <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
            <path d="M1 1l22 22" />
          </svg>
        ) : (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        )}
      </button>
    </div>
  )

  if (!etiqueta) {
    return (
      <label id={id} className="campo-contra">
        {campo}
        {error && <span className="campo-error-msg">{mensajeError}</span>}
      </label>
    )
  }

  return (
    <label id={id} className={`campo-auth campo-contra${error ? ' campo-error' : ''}`}>
      <span>
        {etiqueta}
        {requerido && <span className="requerido"> *</span>}
      </span>
      {textoAyuda && <span className="campo-ayuda">{textoAyuda}</span>}
      {campo}
      {error && <span className="campo-error-msg">{mensajeError}</span>}
    </label>
  )
}

export default CampoContrasena