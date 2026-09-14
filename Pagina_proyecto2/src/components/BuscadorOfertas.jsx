function BuscadorOfertas({ filtro, setFiltro, onBuscar, anchoCompleto = false }) {
  const hayFiltro = filtro.trabajo.trim() !== '' || filtro.ubicacion.trim() !== ''

  const limpiar = () => setFiltro({ trabajo: '', ubicacion: '' })

  const enviar = (e) => {
    e.preventDefault()
    onBuscar?.()
  }

  const alTeclear = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      onBuscar?.()
    }
  }

  return (
    <form
      className={`buscador-ofertas${anchoCompleto ? ' buscador-completo' : ''}`}
      onSubmit={enviar}
      onKeyDown={alTeclear}
    >
      <label className="campo-busqueda">
        <span>Trabajo</span>
        <div className="input-icono">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="text"
            placeholder="Maestro de obra, Albanil, Soldador..."
            value={filtro.trabajo}
            onChange={(e) => setFiltro({ ...filtro, trabajo: e.target.value })}
          />
        </div>
      </label>

      <label className="campo-busqueda">
        <span>Ubicacion</span>
        <div className="input-icono">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
          <input
            type="text"
            placeholder="Bogota, Medellin..."
            value={filtro.ubicacion}
            onChange={(e) => setFiltro({ ...filtro, ubicacion: e.target.value })}
          />
        </div>
      </label>

      {hayFiltro && (
        <button
          type="button"
          className="btn-limpiar"
          onClick={limpiar}
          title="Limpiar busqueda"
        >
          x
        </button>
      )}
    </form>
  )
}

export default BuscadorOfertas