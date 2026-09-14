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
        <button
          type="button"
          className="btn btn-primary"
          onClick={descargarReporte}
          disabled={generandoReporte}
        >
          {generandoReporte ? 'Generando...' : 'Descargar reporte PDF'}
        </button>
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
            {postulaciones.map((p) => (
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
            {!cargando && postulaciones.length === 0 && (
              <tr>
                <td colSpan="6">Aun no recibes postulaciones.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default PostulacionesEmpresa