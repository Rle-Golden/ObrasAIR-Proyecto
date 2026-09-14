import { useEffect, useState } from 'react'
import * as adminService from '../services/adminService'
import { mensajeError } from '../lib/errores'
import { formatoMoneda, nombreTipoContrato } from '../lib/constantes'
import Modal from '../components/Modal'

function OfertasAdmin() {
  const [pestana, setPestana] = useState('ofertas')
  const [ofertas, setOfertas] = useState([])
  const [postulaciones, setPostulaciones] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [exito, setExito] = useState('')
  const [modal, setModal] = useState(null)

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

  return (
    <div className="contenedor">
      <h1>Gestion de ofertas</h1>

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
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {ofertas.map((oferta) => (
                    <tr key={oferta.idOferta}>
                      <td>{oferta.nombreOferta}</td>
                      <td>{oferta.razonSocial}</td>
                      <td>{oferta.ciudad}</td>
                      <td>{nombreTipoContrato(oferta.tipoContrato)}</td>
                      <td>{formatoMoneda(oferta.salarioOferta)}</td>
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
                  {ofertas.length === 0 && (
                    <tr>
                      <td colSpan="6">No hay ofertas publicadas.</td>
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
                  {postulaciones.map((postulacion) => (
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
                  {postulaciones.length === 0 && (
                    <tr>
                      <td colSpan="7">No hay postulaciones registradas.</td>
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