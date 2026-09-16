import { useEffect, useMemo, useState } from 'react'
import * as adminService from '../services/adminService'
import { mensajeError } from '../lib/errores'
import { formatoMoneda, nombreTipoContrato, ESTADOS_POSTULACION } from '../lib/constantes'
import { generarReportePostulaciones } from '../lib/reportePostulaciones'
import Modal from '../components/Modal'

function enRangoFechas(fecha, desde, hasta) {
  const fechaValida = new Date(fecha)
  if (Number.isNaN(fechaValida.getTime())) return false
  if (desde && fechaValida < new Date(`${desde}T00:00:00`)) return false
  if (hasta && fechaValida > new Date(`${hasta}T23:59:59`)) return false
  return true
}

function OfertasAdmin() {
  const [pestana, setPestana] = useState('ofertas')
  const [ofertas, setOfertas] = useState([])
  const [postulaciones, setPostulaciones] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [exito, setExito] = useState('')
  const [modal, setModal] = useState(null)
  const [empresaFiltro, setEmpresaFiltro] = useState('')
  const [desde, setDesde] = useState('')
  const [hasta, setHasta] = useState('')
  const [generandoReporte, setGenerandoReporte] = useState(false)
  const [estadoFiltro, setEstadoFiltro] = useState('')

  useEffect(() => {
    const cargar = async () => {
      try {
        const [o, p] = await Promise.all([
          adminService.listarOfertas(),
          adminService.listarPostulaciones(),
        ])
        setOfertas(o)
        setPostulaciones(p)
      } catch (err) {
        setError(mensajeError(err))
      } finally {
        setCargando(false)
      }
    }
    cargar()
  }, [])

  const empresas = useMemo(() => {
    const nombres = new Set()
    postulaciones.forEach((p) => p.nombreEmpresa && nombres.add(p.nombreEmpresa))
    ofertas.forEach((o) => o.razonSocial && nombres.add(o.razonSocial))
    return [...nombres].sort((a, b) => a.localeCompare(b))
  }, [ofertas, postulaciones])

  const ofertasFiltradas = ofertas.filter(
    (o) =>
      (!empresaFiltro || o.razonSocial === empresaFiltro) &&
      enRangoFechas(o.fechaOferta, desde, hasta),
  )

  const postulacionesFiltradas = postulaciones.filter(
    (p) =>
      (!empresaFiltro || p.nombreEmpresa === empresaFiltro) &&
      enRangoFechas(p.fechaPostulacion, desde, hasta) &&
      (!estadoFiltro || p.estadoPostulacion === estadoFiltro),
  )

  const fuentesFecha = pestana === 'ofertas' ? ofertas.map((o) => o.fechaOferta) : postulaciones.map((p) => p.fechaPostulacion)
  const marcasDeFecha = fuentesFecha
    .map((f) => new Date(f))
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

  const confirmarEliminarOferta = async () => {
    try {
      await adminService.eliminarOferta(modal.item.idOferta)
      setOfertas((prev) => prev.filter((o) => o.idOferta !== modal.item.idOferta))
      setPostulaciones((prev) => prev.filter((p) => p.idOferta !== modal.item.idOferta))
      setExito('Oferta eliminada')
      setError('')
    } catch (err) {
      setError(mensajeError(err))
    } finally {
      setModal(null)
    }
  }

  const confirmarEliminarPostulacion = async () => {
    try {
      await adminService.eliminarPostulacion(modal.item.idPostulacion)
      setPostulaciones((prev) => prev.filter((p) => p.idPostulacion !== modal.item.idPostulacion))
      setExito('Postulacion eliminada')
      setError('')
    } catch (err) {
      setError(mensajeError(err))
    } finally {
      setModal(null)
    }
  }

  const descargarReporte = () => {
    setGenerandoReporte(true)
    setError('')
    try {
      generarReportePostulaciones({
        ofertas,
        postulaciones,
        desde,
        hasta,
        empresa: empresaFiltro,
        estado: estadoFiltro,
      })
    } catch (err) {
      setError(mensajeError(err))
    } finally {
      setGenerandoReporte(false)
    }
  }

  const limpiarFiltros = () => {
    setEmpresaFiltro('')
    setDesde('')
    setHasta('')
    setEstadoFiltro('')
  }

  return (
    <div className="contenedor">
      <div className="reporte-cabecera">
        <h1>Gestion de ofertas</h1>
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
        {pestana === 'postulaciones' && (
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
        )}
        <label className="filtro">
          Empresa
          <select value={empresaFiltro} onChange={(e) => setEmpresaFiltro(e.target.value)}>
            <option value="">Todas</option>
            {empresas.map((empresa) => (
              <option key={empresa} value={empresa}>
                {empresa}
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
        {(empresaFiltro || desde || hasta || estadoFiltro) && (
          <button type="button" className="btn" onClick={limpiarFiltros}>
            Limpiar
          </button>
        )}
      </div>

      {error && <p className="error">{error}</p>}
      {exito && <p className="exito">{exito}</p>}
      {cargando && <p>Cargando...</p>}

      {!cargando && (
        <>
          <div className="tabs">
            {[
              { id: 'ofertas', label: 'Ofertas' },
              { id: 'postulaciones', label: 'Postulaciones' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`tab${pestana === tab.id ? ' activo' : ''}`}
                onClick={() => setPestana(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {pestana === 'ofertas' && (
            <div className="tabla-wrap">
              <table className="tabla">
                <thead>
                  <tr>
                    <th>Oferta</th>
                    <th>Empresa</th>
                    <th>Ciudad</th>
                    <th>Contrato</th>
                    <th>Salario</th>
                    <th>Fecha</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {ofertasFiltradas.map((oferta) => (
                    <tr key={oferta.idOferta}>
                      <td>{oferta.nombreOferta}</td>
                      <td>{oferta.razonSocial}</td>
                      <td>{oferta.ciudad}</td>
                      <td>{nombreTipoContrato(oferta.tipoContrato)}</td>
                      <td>{formatoMoneda(oferta.salarioOferta)}</td>
                      <td>{oferta.fechaOferta || 'Sin fecha'}</td>
                      <td>
                        <button
                          type="button"
                          className="btn"
                          onClick={() =>
                            setModal({
                              tipo: 'oferta',
                              item: oferta,
                              mensaje: 'Se eliminara la oferta y sus postulaciones.',
                            })
                          }
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))}
                  {ofertasFiltradas.length === 0 && (
                    <tr>
                      <td colSpan="7">
                        {ofertas.length === 0
                          ? 'No hay ofertas publicadas.'
                          : 'No hay ofertas con los filtros seleccionados.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {pestana === 'postulaciones' && (
            <div className="tabla-wrap">
              <table className="tabla">
                <thead>
                  <tr>
                    <th>Aspirante</th>
                    <th>Documento</th>
                    <th>Oferta</th>
                    <th>Empresa</th>
                    <th>Estado</th>
                    <th>Fecha</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {postulacionesFiltradas.map((postulacion) => (
                    <tr key={postulacion.idPostulacion}>
                      <td>{postulacion.nombreAspirante}</td>
                      <td>{postulacion.numDoc}</td>
                      <td>{postulacion.nombreOferta}</td>
                      <td>{postulacion.nombreEmpresa}</td>
                      <td>{postulacion.estadoPostulacion}</td>
                      <td>
                        {new Date(postulacion.fechaPostulacion).toLocaleDateString('es-CO')}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn"
                          onClick={() =>
                            setModal({
                              tipo: 'postulacion',
                              item: postulacion,
                              mensaje: 'Se eliminara esta postulacion.',
                            })
                          }
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))}
                  {postulacionesFiltradas.length === 0 && (
                    <tr>
                      <td colSpan="7">
                        {postulaciones.length === 0
                          ? 'No hay postulaciones registradas.'
                          : 'No hay postulaciones con los filtros seleccionados.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      <Modal
        abierto={modal !== null && modal?.tipo === 'oferta'}
        titulo="Eliminar oferta"
        mensaje={modal?.mensaje}
        textoConfirmar="Eliminar"
        textoCancelar="Cancelar"
        onConfirmar={confirmarEliminarOferta}
        onCancelar={() => setModal(null)}
      />

      <Modal
        abierto={modal !== null && modal?.tipo === 'postulacion'}
        titulo="Eliminar postulacion"
        mensaje={modal?.mensaje}
        textoConfirmar="Eliminar"
        textoCancelar="Cancelar"
        onConfirmar={confirmarEliminarPostulacion}
        onCancelar={() => setModal(null)}
      />
    </div>
  )
}

export default OfertasAdmin