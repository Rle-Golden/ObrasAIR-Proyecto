function Modal({
  abierto,
  titulo,
  mensaje,
  textoConfirmar,
  textoCancelar,
  onConfirmar,
  onCancelar,
  children,
}) {
  if (!abierto) return null

  return (
    <div className="modal-overlay" onClick={onCancelar}>
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        {!children && (
          <div className="modal-icono">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
              <path d="M12 9v4" />
              <path d="M12 17h.01" />
            </svg>
          </div>
        )}
        <h3 className="modal-titulo">{titulo}</h3>
        {children ? (
          <div className="modal-contenido">{children}</div>
        ) : (
          <p className="modal-mensaje">{mensaje}</p>
        )}
        {(textoConfirmar || textoCancelar) && (
          <div className="modal-acciones">
            {textoCancelar && (
              <button type="button" className="btn" onClick={onCancelar}>
                {textoCancelar}
              </button>
            )}
            {textoConfirmar && (
              <button type="button" className="btn btn-primary" onClick={onConfirmar}>
                {textoConfirmar}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default Modal