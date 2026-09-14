function CampoIcono({
  etiqueta,
  tipo = 'text',
  valor,
  cambio,
  requerido = false,
  placeholder,
  autoCompletar,
  deshabilitado = false,
  mensajeError,
  id,
  invalido = false,
}) {
  const error = Boolean(mensajeError) || invalido

  const campo = (
    <div className={`input-icono input-con-icono${error ? ' input-error' : ''}`}>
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
        type={tipo}
        value={valor}
        onChange={cambio}
        required={requerido}
        placeholder={placeholder}
        autoComplete={autoCompletar}
        disabled={deshabilitado}
      />
    </div>
  )

  if (!etiqueta) {
    return (
      <label id={id} className="campo-icono">
        {campo}
        {error && <span className="campo-error-msg">{mensajeError}</span>}
      </label>
    )
  }

  return (
    <label id={id} className={`campo-auth campo-icono${error ? ' campo-error' : ''}`}>
      <span>
        {etiqueta}
        {requerido && <span className="requerido"> *</span>}
      </span>
      {campo}
      {error && <span className="campo-error-msg">{mensajeError}</span>}
    </label>
  )
}

export default CampoIcono