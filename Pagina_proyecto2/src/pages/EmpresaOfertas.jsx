import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import Modal from '../components/Modal'
import CiudadSelect from '../components/CiudadSelect'
import * as ofertaService from '../services/ofertaService'
import { VACANTES_CONSTRUCCION, TIPOS_CONTRATO, nombreTipoContrato, formatoMoneda } from '../lib/constantes'
import { mensajeError, validarNoNegativos } from '../lib/errores'

const ofertaVacia = () => ({
  nombreOferta: '',
  tipoContrato: TIPOS_CONTRATO[0].value,
  dirOferta: '',
  ciudadOferta: '',
  intHoraria: 8,
  descripOferta: '',
  salarioOferta: '',
})

function EmpresaOfertas() {
  const { user } = useAuth()
  const [ofertas, setOfertas] = useState([])
  const [form, setForm] = useState(ofertaVacia())
  const [ofertaAEliminar, setOfertaAEliminar] = useState(null)
  const [editandoId, setEditandoId] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')

  useEffect(() => {
    void (async () => {
      try {
        setOfertas(await ofertaService.listarOfertasEmpresa(user.nitEmpresa))
      } catch (err) {
        setError(mensajeError(err))
      } finally {
        setCargando(false)
      }
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const cargar = async () => {
    try {
      setOfertas(await ofertaService.listarOfertasEmpresa(user.nitEmpresa))
    } catch (err) {
      setError(mensajeError(err))
    } finally {
      setCargando(false)
    }
  }

  const guardar = async (e) => {
    e.preventDefault()
    setError('')
    setMensaje('')

    const invalido = validarNoNegativos({
      'Intensidad horaria': form.intHoraria,
      'Salario': form.salarioOferta,
    })
    if (invalido) {
      setError(`El campo "${invalido}" no puede ser un numero negativo (no uses el signo -)`)
      return
    }

    if (Number(form.intHoraria) > 42) {
      setError('Segun la ley colombiana, la jornada semanal maxima es de 42 horas. Ajusta la intensidad horaria.')
      return
    }

    if (Number(form.salarioOferta) < 500000) {
      setError('El salario minimo es de $500.000. Ajusta el valor del salario.')
      return
    }

    const datos = {
      ...form,
      nitEmpresa: user.nitEmpresa,
      tipoContrato: Number(form.tipoContrato),
      intHoraria: Number(form.intHoraria),
      salarioOferta: Number(form.salarioOferta) || 0,
    }
    try {
      if (editandoId) {
        await ofertaService.actualizarOferta(editandoId, datos)
        setMensaje('Oferta actualizada')
      } else {
        await ofertaService.crearOferta(datos)
        setMensaje('Oferta creada')
      }
      setForm(ofertaVacia())
      setEditandoId(null)
      await cargar()
    } catch (err) {
      setError(mensajeError(err))
    }
  }

  const editar = (oferta) => {
    setEditandoId(oferta.idOferta)
    setForm({
      nombreOferta: oferta.nombreOferta,
      tipoContrato: oferta.tipoContrato,
      dirOferta: oferta.dirOferta,
      ciudadOferta: oferta.ciudadOferta ?? '',
      intHoraria: oferta.intHoraria,
      descripOferta: oferta.descripOferta,
      salarioOferta: oferta.salarioOferta,
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const eliminar = async (idOferta) => {
    setOfertaAEliminar(null)
    try {
      await ofertaService.eliminarOferta(idOferta)
      await cargar()
    } catch (err) {
      setError(mensajeError(err))
    }
  }

  return (
    <div className="contenedor">
      <h1>{editandoId ? 'Editar oferta' : 'Publicar nueva oferta'}</h1>

      {error && <p className="error">{error}</p>}
      {mensaje && <p className="exito">{mensaje}</p>}

      <form className="card form-oferta" onSubmit={guardar}>
        <label>
<span>Nombre de la oferta <span className="requerido">*</span></span>
          <select
            value={form.nombreOferta}
            onChange={(e) => setForm({ ...form, nombreOferta: e.target.value })}
            required
          >
            <option value="" disabled>
              Selecciona la vacante
            </option>
            {editandoId && !VACANTES_CONSTRUCCION.includes(form.nombreOferta) && (
              <option value={form.nombreOferta}>{form.nombreOferta}</option>
            )}
            {VACANTES_CONSTRUCCION.map((vacante) => (
              <option key={vacante} value={vacante}>
                {vacante}
              </option>
            ))}
          </select>
        </label>
        <div className="fila">
          <label>
            Tipo de contrato
            <select
              value={form.tipoContrato}
              onChange={(e) => setForm({ ...form, tipoContrato: Number(e.target.value) })}
            >
              {TIPOS_CONTRATO.map((tipo) => (
                <option key={tipo.value} value={tipo.value}>
                  {tipo.label}
                </option>
              ))}
            </select>
          </label>
          <label>
<span>Intensidad horaria (horas semanales) <span className="requerido">*</span></span>
            <input
              type="number"
              min="0"
              max="42"
              value={form.intHoraria}
              onChange={(e) => setForm({ ...form, intHoraria: e.target.value })}
              required
            />
          </label>
        </div>
        <div className="fila">
          <label>
<span>Direccion del trabajo <span className="requerido">*</span></span>
            <input
              type="text"
              value={form.dirOferta}
              onChange={(e) => setForm({ ...form, dirOferta: e.target.value })}
              required
            />
          </label>
          <label>
<span>Ciudad <span className="requerido">*</span></span>
            <CiudadSelect
              valor={form.ciudadOferta}
              requerido
              cambio={(e) => setForm({ ...form, ciudadOferta: e.target.value })}
            />
          </label>
        </div>
        <label>
<span>Salario (minimo 500.000) <span className="requerido">*</span></span>
          <input
            type="number"
            min="500000"
            step="1"
            value={form.salarioOferta}
            onChange={(e) => setForm({ ...form, salarioOferta: e.target.value })}
            required
          />
        </label>
        <label>
<span>Descripcion <span className="requerido">*</span></span>
          <textarea
            rows="4"
            value={form.descripOferta}
            onChange={(e) => setForm({ ...form, descripOferta: e.target.value })}
            required
          />
        </label>
        <div className="acciones">
          <button type="submit" className="btn btn-primary">
            {editandoId ? 'Guardar cambios' : 'Publicar oferta'}
          </button>
          {editandoId && (
            <button type="button" className="btn" onClick={() => {
              setEditandoId(null)
              setForm(ofertaVacia())
            }}>
              Cancelar
            </button>
          )}
        </div>
      </form>

      <h2>Mis ofertas publicadas</h2>
      {cargando && <p>Cargando...</p>}
      <div className="grid-ofertas">
        {ofertas.map((oferta) => (
          <div key={oferta.idOferta} className="card card-oferta-enlace">
            <div className="oferta-titulo">
              <span className="oferta-avatar">{oferta.nombreOferta.charAt(0)}</span>
              <div>
                <h3>{oferta.nombreOferta}</h3>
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
                <strong>Horario:</strong> {oferta.intHoraria} horas
              </p>
              <p>
                <strong>Direccion:</strong> {oferta.dirOferta}
              </p>
            </div>
            <p className="descripcion">{oferta.descripOferta}</p>
            <div className="acciones">
              <button type="button" className="btn" onClick={() => editar(oferta)}>
                Editar
              </button>
              <button type="button" className="btn btn-peligro" onClick={() => setOfertaAEliminar(oferta.idOferta)}>
                Eliminar
              </button>
            </div>
          </div>
        ))}
        {!cargando && ofertas.length === 0 && <p>Aun no has publicado ofertas.</p>}
      </div>

      <Modal
        abierto={ofertaAEliminar !== null}
        titulo="Eliminar oferta"
        mensaje="Seguro que deseas eliminar esta oferta?"
        textoConfirmar="Si, eliminar"
        textoCancelar="Cancelar"
        onConfirmar={() => eliminar(ofertaAEliminar)}
        onCancelar={() => setOfertaAEliminar(null)}
      />
    </div>
  )
}

export default EmpresaOfertas