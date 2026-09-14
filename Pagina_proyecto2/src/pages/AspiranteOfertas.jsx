import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import BuscadorOfertas from '../components/BuscadorOfertas'
import * as ofertaService from '../services/ofertaService'
import * as postulacionService from '../services/postulacionService'
import * as perfilService from '../services/perfilService'
import { formatoMoneda, nombreTipoContrato, filtrarOfertas } from '../lib/constantes'
import { mensajeError } from '../lib/errores'

function AspiranteOfertas() {
  const { user } = useAuth()
  const [ofertas, setOfertas] = useState([])
  const [filtro, setFiltro] = useState({ trabajo: '', ubicacion: '' })
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [aviso, setAviso] = useState('')
  const [postulado, setPostulado] = useState({})

  useEffect(() => {
    void (async () => {
      try {
        const data = await ofertaService.listarOfertas()
        setOfertas(data)
        const mis = await postulacionService.listarPostulacionesAspirante(user.numDoc)
        const ids = Object.fromEntries(mis.map((p) => [p.idOferta, p.estadoPostulacion]))
        setPostulado(ids)
      } catch (err) {
        setError(mensajeError(err))
      } finally {
        setCargando(false)
      }
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const postular = async (idOferta) => {
    setMensaje('')
    setError('')
    setAviso('')
    try {
      const hojaVida = await perfilService.obtenerHojaVida(user.numDoc)
      if (!hojaVida) {
        setAviso('Sube tu hoja de vida antes de postularte')
        window.scrollTo({ top: 0, behavior: 'smooth' })
        return
      }
      const oferta = ofertas.find((o) => o.idOferta === idOferta)
      await postulacionService.postularAOferta(idOferta, user.numDoc)
      setMensaje(`Postulacion realizada correctamente a la oferta: ${oferta?.nombreOferta ?? '#'}`)
      window.scrollTo({ top: 0, behavior: 'smooth' })
      const data = await ofertaService.listarOfertas()
      setOfertas(data)
      const mis = await postulacionService.listarPostulacionesAspirante(user.numDoc)
      const ids = Object.fromEntries(mis.map((p) => [p.idOferta, p.estadoPostulacion]))
      setPostulado(ids)
    } catch (err) {
      setError(mensajeError(err))
    }
  }

  const ofertasDisponibles = ofertas.filter((o) => !postulado[o.idOferta])
  const ofertasFiltradas = filtrarOfertas(ofertasDisponibles, filtro)

  return (
    <div className="contenedor">
      <h1>Ofertas de trabajo disponibles</h1>

      <BuscadorOfertas filtro={filtro} setFiltro={setFiltro} anchoCompleto />

      {error && <p className="error">{error}</p>}
      {mensaje && <p className="exito">{mensaje}</p>}
      {aviso && (
        <p className="aviso">
          <Link to="/perfil">Sube tu hoja de vida</Link> antes de postularte
        </p>
      )}
      {cargando && <p>Cargando ofertas...</p>}

      <div className="grid-ofertas">
        {ofertasFiltradas.map((oferta) => {
          const yaPostulado = postulado[oferta.idOferta]
          return (
            <div key={oferta.idOferta} className="card card-oferta-enlace">
              <div className="oferta-titulo">
                <span className="oferta-avatar">{oferta.nombreOferta.charAt(0)}</span>
                <div>
                  <h3>{oferta.nombreOferta}</h3>
                  <p className="empresa">
                    {oferta.razonSocial} · {oferta.ciudad}
                  </p>
                </div>
              </div>
              <div className="oferta-meta">
                <p>
                  <strong>Contrato:</strong>{' '}
                  <span className="badge azul">{nombreTipoContrato(oferta.tipoContrato)}</span>
                </p>
                <p>
                  <strong>Salario:</strong> {formatoMoneda(oferta.salarioOferta)}
                </p>
                <p>
                  <strong>Intensidad horaria:</strong> {oferta.intHoraria} horas
                </p>
                <p>
                  <strong>Direccion:</strong> {oferta.dirOferta}
                </p>
              </div>
              <p className="descripcion">{oferta.descripOferta}</p>

              {yaPostulado ? (
                <span className="badge gris">Ya te postulaste ({yaPostulado})</span>
              ) : (
                <button type="button" className="btn btn-primary" onClick={() => postular(oferta.idOferta)}>
                  Postularme
                </button>
              )}
            </div>
          )
        })}
        {!cargando && ofertasFiltradas.length === 0 && (
          <p>
            {ofertasDisponibles.length === 0
              ? 'Ya te postulaste a todas las ofertas disponibles.'
              : 'No hay ofertas que coincidan con tu busqueda.'}
          </p>
        )}
      </div>
    </div>
  )
}

export default AspiranteOfertas