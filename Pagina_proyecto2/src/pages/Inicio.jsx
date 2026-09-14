import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import BuscadorOfertas from '../components/BuscadorOfertas'
import * as ofertaService from '../services/ofertaService'
import { formatoMoneda, nombreTipoContrato, filtrarOfertas } from '../lib/constantes'
import { mensajeError } from '../lib/errores'

function Inicio() {
  const [ofertas, setOfertas] = useState([])
  const [filtro, setFiltro] = useState({ trabajo: '', ubicacion: '' })
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [sesionCerrada] = useState(() => {
    try {
      return sessionStorage.getItem('sesionCerrada') === 'true'
    } catch {
      return false
    }
  })
  const navigate = useNavigate()
  const ofertasRef = useRef(null)

  const irAOfertas = () => {
    ofertasRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  useEffect(() => {
    sessionStorage.removeItem('sesionCerrada')

    void (async () => {
      try {
        setOfertas(await ofertaService.listarOfertas())
      } catch (err) {
        setError(mensajeError(err))
      } finally {
        setCargando(false)
      }
    })()
  }, [])

  const ofertasFiltradas = filtrarOfertas(ofertas, filtro)

  return (
    <div>
      <section className="hero">
        <p className="hero-etiqueta">Contratacion para el sector de la construccion</p>
        <h1>ObrasAir</h1>
        <p className="hero-sub">
          Encuentra trabajo o el personal idoneo para tu proxima obra en todo Colombia.
        </p>
        <BuscadorOfertas filtro={filtro} setFiltro={setFiltro} onBuscar={irAOfertas} />
      </section>

      <section className="contenedor" ref={ofertasRef}>
        {sesionCerrada && <p className="exito">Has cerrado sesion correctamente.</p>}
        <div className="seccion-titulo">
          <h2>Ofertas publicadas por las empresas</h2>
          <p>Pulsa Aplicar e inicia sesion para postularte a la oferta que te guste.</p>
        </div>

        {error && <p className="error">{error}</p>}
        {cargando && <p className="cargando">Cargando ofertas...</p>}

        <div className="grid-ofertas">
          {ofertasFiltradas.map((oferta) => (
            <div
              key={oferta.idOferta}
              className="card card-oferta-enlace"
              onClick={() => navigate('/login')}
              title="Inicia sesion para aplicar a esta oferta"
            >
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
              <button type="button" className="btn btn-primary">
                Aplicar
              </button>
            </div>
          ))}
          {!cargando && ofertasFiltradas.length === 0 && (
            <p>No hay ofertas que coincidan con tu busqueda.</p>
          )}
        </div>
      </section>

      <section className="contenedor">
        <div className="seccion-titulo">
          <h2>Como funciona ObrasAir</h2>
        </div>
        <div className="grid-pasos">
          <div className="card card-paso">
            <span className="paso-num">1</span>
            <h3>Crea tu cuenta</h3>
            <p>
              Registrate gratis como aspirante, si buscas trabajo, o como empresa, si quieres
              contratar personal.
            </p>
          </div>
          <div className="card card-paso">
            <span className="paso-num">2</span>
            <h3>Publica o busca ofertas</h3>
            <p>
              Las empresas publican sus vacantes y los aspirantes buscan por cargo y ubicacion.
            </p>
          </div>
          <div className="card card-paso">
            <span className="paso-num">3</span>
            <h3>Postulate y contrata</h3>
            <p>
              Aplicas a las ofertas, las empresas revisan tu hoja de vida y gestionan las
              postulaciones.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Inicio