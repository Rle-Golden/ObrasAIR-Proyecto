import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import * as postulacionService from '../services/postulacionService'
import * as ofertaService from '../services/ofertaService'
import { ESTADOS_POSTULACION } from '../lib/constantes'
import { generarReportePostulaciones } from '../lib/reportePostulaciones'
import { mensajeError } from '../lib/errores'

const claseEstado = {
  Preseleccion: 'badge verde',
  'En revision': 'badge amarillo',
  Rechazado: 'badge rojo',
  Retirado: 'badge gris',
  Contratado: 'badge azul',
}

async function descargarHojaVida(numDoc, nombreArchivo) {
  const token = localStorage.getItem('token')
  const respuesta = await fetch(`/api/aspirantes/${numDoc}/hoja-vida/descargar`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!respuesta.ok) throw new Error('No se pudo descargar la hoja de vida')

  const blob = await respuesta.blob()
  const url = URL.createObjectURL(blob)
  const enlace = document.createElement('a')
  enlace.href = url
  enlace.download = nombreArchivo || 'hoja-de-vida'
  document.body.appendChild(enlace)
  enlace.click()
  enlace.remove()
  URL.revokeObjectURL(url)
}

function PostulacionesEmpresa() {
  const { user } = useAuth()
  const [postulaciones, setPostulaciones] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [descargando, setDescargando] = useState(false)
  const [generandoReporte, setGenerandoReporte] = useState(false)
  const [desde, setDesde] = useState('')
  const [hasta, setHasta] = useState('')
  const [estadoFiltro, setEstadoFiltro] = useState('')

  useEffect(() => {
    const cargar = async () => {
      try {
        const data = await postulacionService.listarPostulacionesEmpresa(user.nitEmpresa)
        setPostulaciones(data)
      } catch (err) {
        setError(mensajeError(err))
      } finally {
        setCargando(false)
      }
    }
    cargar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const cambiarEstado = async (idPostulacion, estado) => {
    try {
      await postulacionService.cambiarEstadoPostulacion(idPostulacion, estado)
      setPostulaciones((prev) =>
        prev.map((p) => (p.idPostulacion === idPostulacion ? { ...p, estadoPostulacion: estado } : p)),
      )
    } catch (err) {
      setError(mensajeError(err))
    }
  }

  const descargar = async (numDoc) => {
    setDescargando(true)
    try {
      await descargarHojaVida(numDoc, `hoja_vida_${numDoc}`)
    } catch (err) {
      setError(mensajeError(err))
    } finally {
      setDescargando(false)
    }
  }

  const enRangoFechas = (fecha) => {
    const fechaValida = new Date(fecha)
    if (Number.isNaN(fechaValida.getTime())) return false
    if (desde && fechaValida < new Date(`${desde}T00:00:00`)) return false
    if (hasta && fechaValida > new Date(`${hasta}T23:59:59`)) return false
    return true
  }

  const filtradas = postulaciones.filter(
    (p) =>
      enRangoFechas(p.fechaPostulacion) &&
      (!estadoFiltro || p.estadoPostulacion === estadoFiltro),
  )

  const marcasDeFecha = postulaciones
    .map((p) => new Date(p.fechaPostulacion))
    .filter((d) => !Number.isNaN(d.getTime()))
  const minFecha = marcasDeFecha.length
    ? new Date(Math.min(...marcasDeFecha.map((d) => d.getTime())))
    : null
  const maxFecha = marcasDeFecha.length
    ? new Date(Math.max(...marcasDeFecha.map((d) => d.getTime())))
    : null
  const aCadena = (d) =>
    d
      ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
          d.getDate(),
        ).padStart(2, '0')}`
      : ''

  const descargarReporte = async () => {
    setGenerandoReporte(true)
    setError('')
    try {
      const ofertas = await ofertaService.listarOfertasEmpresa(user.nitEmpresa)
      const postulacionesEmpresa =
        await postulacionService.listarPostulacionesEmpresa(user.nitEmpresa)
      generarReportePostulaciones({
        ofertas,
        postulaciones: postulacionesEmpresa,
        desde,
        hasta,
        estado: estadoFiltro,
      })
    } catch (err) {
      setError(mensajeError(err))
    } finally {
      setGenerandoReporte(false)
    }
  }

  return (
    <div className="contenedor">
      <div className="reporte-cabecera">
        <h1>Postulaciones recibidas</h1>
        <div className="reporte-acciones">
          <button
            type="button"
            className="btn btn-primary"
            onClick={descargarReporte}
            disabled={generandoReporte}
          >
            {generandoReporte ? 'Generando...' : 'Descargar reporte PDF'}
          </button>
        </div>
      </div>

      {(minFecha || maxFecha) && (
        <p className="filtro-ayuda">
          Fechas disponibles:{' '}
          <strong>
            {minFecha ? minFecha.toLocaleDateString('es-CO') : '?'} al{' '}
            {maxFecha ? maxFecha.toLocaleDateString('es-CO') : '?'}
          </strong>
        </p>
      )}

      <div className="filtros-barra">
        <label className="filtro">
          Estado
          <select value={estadoFiltro} onChange={(e) => setEstadoFiltro(e.target.value)}>
            <option value="">Todos</option>
            {ESTADOS_POSTULACION.map((estado) => (
              <option key={estado} value={estado}>
                {estado}
              </option>
            ))}
          </select>
        </label>
        <label className="filtro">
          Desde
          <input
            type="date"
            value={desde}
            min={aCadena(minFecha)}
            max={aCadena(maxFecha)}
            onChange={(e) => setDesde(e.target.value)}
          />
        </label>
        <label className="filtro">
          Hasta
          <input
            type="date"
            value={hasta}
            min={aCadena(minFecha)}
            max={aCadena(maxFecha)}
            onChange={(e) => setHasta(e.target.value)}
          />
        </label>
        {(desde || hasta || estadoFiltro) && (
          <button
            type="button"
            className="btn"
            onClick={() => {
              setDesde('')
              setHasta('')
              setEstadoFiltro('')
            }}
          >
            Limpiar
          </button>
        )}
      </div>

      {error && <p className="error">{error}</p>}
      {cargando && <p>Cargando...</p>}

      <div className="tabla-wrap">
        <table className="tabla">
          <thead>
            <tr>
              <th>Aspirante</th>
              <th>Documento</th>
              <th>Oferta</th>
              <th>Fecha</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtradas.map((p) => (
              <tr key={p.idPostulacion}>
                <td>{p.nombreAspirante}</td>
                <td>{p.numDoc}</td>
                <td>{p.nombreOferta}</td>
                <td>{new Date(p.fechaPostulacion).toLocaleDateString('es-CO')}</td>
                <td>
                  <select
                    className={claseEstado[p.estadoPostulacion] ?? 'badge'}
                    value={p.estadoPostulacion}
                    onChange={(e) => cambiarEstado(p.idPostulacion, e.target.value)}
                  >
                    {ESTADOS_POSTULACION.map((estado) => (
                      <option key={estado} value={estado}>
                        {estado}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => descargar(p.numDoc)}
                    disabled={descargando}
                  >
                    Hoja de vida
                  </button>
                </td>
              </tr>
            ))}
            {!cargando && filtradas.length === 0 && (
              <tr>
                <td colSpan="6">
                  {postulaciones.length === 0
                    ? 'Aun no recibes postulaciones.'
                    : 'No hay postulaciones con los filtros seleccionados.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default PostulacionesEmpresa