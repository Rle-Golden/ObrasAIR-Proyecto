import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import Modal from '../components/Modal'
import * as postulacionService from '../services/postulacionService'
import { formatoMoneda, nombreTipoContrato } from '../lib/constantes'
import { mensajeError } from '../lib/errores'

const claseEstado = {
  Preseleccion: 'badge verde',
  'En revision': 'badge amarillo',
  Rechazado: 'badge rojo',
  Retirado: 'badge gris',
  Contratado: 'badge azul',
}

function MisPostulaciones() {
  const { user } = useAuth()
  const [postulaciones, setPostulaciones] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [aEliminar, setAEliminar] = useState(null)
  const [detalle, setDetalle] = useState(null)

  const cargar = async () => {
    try {
      const data = await postulacionService.listarPostulacionesAspirante(user.numDoc)
      setPostulaciones(data)
    } catch (err) {
      setError(mensajeError(err))
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    void (async () => {
      try {
        const data = await postulacionService.listarPostulacionesAspirante(user.numDoc)
        setPostulaciones(data)
      } catch (err) {
        setError(mensajeError(err))
      } finally {
        setCargando(false)
      }
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const eliminar = async (idPostulacion) => {
    setAEliminar(null)
    setMensaje('')
    setError('')
    try {
      await postulacionService.eliminarPostulacion(idPostulacion)
      setMensaje('Postulacion eliminada correctamente')
      await cargar()
    } catch (err) {
      setError(mensajeError(err))
    }
  }

  return (
    <div className="contenedor">
      <h1>Mis postulaciones</h1>

      {error && <p className="error">{error}</p>}
      {mensaje && <p className="exito">{mensaje}</p>}
      {cargando && <p>Cargando...</p>}

      <div className="tabla-wrap">
        <table className="tabla">
          <thead>
            <tr>
              <th>Oferta</th>
              <th>Empresa</th>
              <th>Fecha</th>
              <th>Estado</th>
              <th colSpan="2">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {postulaciones.map((p) => (
              <tr key={p.idPostulacion}>
                <td>{p.nombreOferta}</td>
                <td>{p.nombreEmpresa}</td>
                <td>{new Date(p.fechaPostulacion).toLocaleDateString('es-CO')}</td>
                <td>
                  <span className={claseEstado[p.estadoPostulacion] ?? 'badge'}>
                    {p.estadoPostulacion}
                  </span>
                </td>
                <td>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => setDetalle(p)}
                  >
                    Ver
                  </button>
                </td>
                <td>
                  <button
                    type="button"
                    className="btn btn-peligro"
                    onClick={() => setAEliminar(p.idPostulacion)}
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
            {!cargando && postulaciones.length === 0 && (
              <tr>
                <td colSpan="6">Aun no te has postulado a ninguna oferta.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal
        abierto={detalle !== null}
        titulo={detalle?.nombreOferta ?? ''}
        onCancelar={() => setDetalle(null)}
        textoConfirmar="Cerrar"
        onConfirmar={() => setDetalle(null)}
      >
        {detalle && (
          <div className="detalle-oferta">
            <p>
              <strong>Empresa:</strong> {detalle.nombreEmpresa}
            </p>
            <p>
              <strong>Ciudad:</strong> {detalle.ciudad ?? '-'}
            </p>
            <p>
              <strong>Contrato:</strong> {nombreTipoContrato(detalle.tipoContrato)}
            </p>
            <p>
              <strong>Salario:</strong> {formatoMoneda(detalle.salarioOferta)}
            </p>
            <p>
              <strong>Intensidad horaria:</strong> {detalle.intHoraria} horas
            </p>
            <p>
              <strong>Direccion:</strong> {detalle.dirOferta}
            </p>
            <p className="descripcion">{detalle.descripOferta}</p>
            <hr />
            <p>
              <strong>Postulacion:</strong>{' '}
              {new Date(detalle.fechaPostulacion).toLocaleDateString('es-CO')}
            </p>
            <p>
              <span className={claseEstado[detalle.estadoPostulacion] ?? 'badge'}>
                {detalle.estadoPostulacion}
              </span>
            </p>
          </div>
        )}
      </Modal>

      <Modal
        abierto={aEliminar !== null}
        titulo="Eliminar postulacion"
        mensaje="Seguro que deseas eliminar esta postulacion?"
        textoConfirmar="Si, eliminar"
        textoCancelar="Cancelar"
        onConfirmar={() => eliminar(aEliminar)}
        onCancelar={() => setAEliminar(null)}
      />
    </div>
  )
}

export default MisPostulaciones