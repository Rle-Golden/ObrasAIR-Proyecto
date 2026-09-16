import { useEffect, useState } from 'react'
import * as adminService from '../services/adminService'
import * as perfilService from '../services/perfilService'
import { TIPOS_DOCUMENTO, unirCiudadDireccion } from '../lib/constantes'
import { mensajeError, validarNoNegativos, validarContrasena, fuerzaContrasena } from '../lib/errores'
import CampoContrasena from '../components/CampoContrasena'
import CampoIcono from '../components/CampoIcono'
import CiudadSelect from '../components/CiudadSelect'

const etiquetaRol = {
  aspirante: 'Aspirante',
  empresa: 'Empresa',
  admin: 'Administrador',
}

const aspiranteVacio = () => ({
  usuario: '',
  contrasena: '',
  estadoRol: true,
  tipoDoc: '',
  numDoc: '',
  primerNombre: '',
  segundoNombre: '',
  primerApellido: '',
  segundoApellido: '',
  celular: '',
  dirAsp: '',
  correoAsp: '',
})

const empresaVacia = () => ({
  usuario: '',
  contrasena: '',
  estadoRol: true,
  nitEmpresa: '',
  razonSocial: '',
  telefonoEmpresa: '',
  ciudadEmpresa: '',
  direccionEmpresa: '',
  correoEmpresa: '',
  repTipoDoc: TIPOS_DOCUMENTO[0],
  repNumDoc: '',
  repPrimerNombre: '',
  repSegundoNombre: '',
  repPrimerApellido: '',
  repSegundoApellido: '',
  repTelefono: '',
  repDireccion: '',
})

function AdminDashboard() {
  const [usuarios, setUsuarios] = useState([])
  const [filtro, setFiltro] = useState('todos')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [exito, setExito] = useState('')

  const [formAbierto, setFormAbierto] = useState(false)
  const [editando, setEditando] = useState(null)
  const [tipo, setTipo] = useState('aspirante')
  const [aspirante, setAspirante] = useState(aspiranteVacio())
  const [empresa, setEmpresa] = useState(empresaVacia())
  const [guardando, setGuardando] = useState(false)
  const [errorContrasena, setErrorContrasena] = useState('')

  const cargar = async () => {
    try {
      setUsuarios(await adminService.listarUsuarios())
    } catch (err) {
      setError(mensajeError(err))
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    void (async () => {
      try {
        setUsuarios(await adminService.listarUsuarios())
      } catch (err) {
        setError(mensajeError(err))
      } finally {
        setCargando(false)
      }
    })()
  }, [])

  const cambiarEstado = async (idRol, estadoActual) => {
    setError('')
    try {
      await adminService.cambiarEstadoUsuario(idRol, !estadoActual)
      setUsuarios((prev) =>
        prev.map((u) => (u.idRol === idRol ? { ...u, estadoRol: !estadoActual } : u)),
      )
    } catch (err) {
      setError(mensajeError(err))
    }
  }

  const abrirNuevo = (tipoNuevo) => {
    setError('')
    setExito('')
    setErrorContrasena('')
    setTipo(tipoNuevo)
    setAspirante(aspiranteVacio())
    setEmpresa(empresaVacia())
    setEditando(null)
    setFormAbierto(true)
  }

  const abrirEditar = async (usuario) => {
    setError('')
    setExito('')
    setErrorContrasena('')
    setFormAbierto(true)
    setEditando(usuario.idRol)
    setTipo(usuario.tipoRol)
    try {
      if (usuario.tipoRol === 'empresa') {
        const datos = await perfilService.getEmpresa(usuario.nitEmpresa)
        setEmpresa({
          ...empresaVacia(),
          ...datos,
          usuario: usuario.usuario,
          estadoRol: usuario.estadoRol,
        })
      } else {
        const datos = await perfilService.getAspirante(usuario.numDoc)
        setAspirante({
          ...aspiranteVacio(),
          ...datos,
          usuario: usuario.usuario,
          estadoRol: usuario.estadoRol,
        })
      }
    } catch (err) {
      setError(mensajeError(err))
    }
  }

  const cerrarForm = () => {
    setFormAbierto(false)
    setEditando(null)
    setAspirante(aspiranteVacio())
    setEmpresa(empresaVacia())
  }

  const guardar = async (e) => {
    e.preventDefault()
    setError('')
    setExito('')
    setGuardando(true)
    try {
      if (tipo === 'empresa') {
        const invalido = validarNoNegativos({
          'Telefono': empresa.telefonoEmpresa,
          'Documento del representante': empresa.repNumDoc,
          'Telefono del representante': empresa.repTelefono,
        })
        if (invalido) {
          setError(`El campo "${invalido}" no puede ser un numero negativo (no uses el signo -)`)
          return
        }
        const payload = {
          usuario: empresa.usuario,
          correoEmpresa: empresa.correoEmpresa,
          nitEmpresa: Number(empresa.nitEmpresa),
          razonSocial: empresa.razonSocial,
          telefonoEmpresa: Number(empresa.telefonoEmpresa),
          direccionEmpresa: unirCiudadDireccion(empresa.ciudadEmpresa, empresa.direccionEmpresa),
        }
        if (!editando) {
          payload.repTipoDoc = empresa.repTipoDoc
          payload.repNumDoc = Number(empresa.repNumDoc)
          payload.repPrimerNombre = empresa.repPrimerNombre
          payload.repSegundoNombre = empresa.repSegundoNombre || null
          payload.repPrimerApellido = empresa.repPrimerApellido
          payload.repSegundoApellido = empresa.repSegundoApellido || null
          payload.repTelefono = Number(empresa.repTelefono)
          payload.repDireccion = empresa.repDireccion || empresa.direccionEmpresa
        }
        if (!editando) {
          const errorPassword = validarContrasena(empresa.contrasena)
          if (errorPassword) {
            setErrorContrasena(errorPassword)
            setError(errorPassword)
            window.scrollTo({ top: 0, behavior: 'smooth' })
            return
          }
          await adminService.crearEmpresa({ ...payload, contrasena: empresa.contrasena })
          setExito('Empresa creada')
        } else {
          await adminService.actualizarUsuario(editando, {
            usuario: empresa.usuario,
            contrasena: empresa.contrasena || null,
            estadoRol: Boolean(empresa.estadoRol),
          })
          await perfilService.updateEmpresa(payload.nitEmpresa, payload)
          setExito('Empresa actualizada')
        }
      } else {
        const invalido = validarNoNegativos({ 'Celular': aspirante.celular })
        if (invalido) {
          setError(`El campo "${invalido}" no puede ser un numero negativo (no uses el signo -)`)
          return
        }
        const payload = {
          usuario: aspirante.usuario,
          correoAsp: aspirante.usuario,
          tipoDoc: aspirante.tipoDoc,
          numDoc: Number(aspirante.numDoc),
          primerNombre: aspirante.primerNombre,
          segundoNombre: aspirante.segundoNombre,
          primerApellido: aspirante.primerApellido,
          segundoApellido: aspirante.segundoApellido,
          celular: Number(aspirante.celular),
          dirAsp: aspirante.dirAsp,
        }
        if (!editando) {
          const errorPassword = validarContrasena(aspirante.contrasena)
          if (errorPassword) {
            setErrorContrasena(errorPassword)
            setError(errorPassword)
            window.scrollTo({ top: 0, behavior: 'smooth' })
            return
          }
          await adminService.crearAspirante({ ...payload, contrasena: aspirante.contrasena })
          setExito('Aspirante creado')
        } else {
          await adminService.actualizarUsuario(editando, {
            usuario: aspirante.usuario,
            contrasena: aspirante.contrasena || null,
            estadoRol: Boolean(aspirante.estadoRol),
          })
          await perfilService.updateAspirante(payload.numDoc, payload)
          setExito('Aspirante actualizado')
        }
      }
      cerrarForm()
      await cargar()
    } catch (err) {
      setError(mensajeError(err))
    } finally {
      setGuardando(false)
    }
  }

  const visibles = usuarios.filter((u) => filtro === 'todos' || u.tipoRol === filtro)

  return (
    <div className="contenedor">
      <div className="admin-cabecera">
        <h1>Gestion de usuarios</h1>
        <div className="admin-acciones">
          <button type="button" className="btn btn-primary" onClick={() => abrirNuevo('aspirante')}>
            Nuevo aspirante
          </button>
          <button type="button" className="btn" onClick={() => abrirNuevo('empresa')}>
            Nueva empresa
          </button>
        </div>
      </div>

      {error && <p className="error">{error}</p>}
      {exito && <p className="exito">{exito}</p>}

      {formAbierto && (
        <form className="card form-usuario" onSubmit={guardar}>
          <div className="form-usuario-cabecera">
            <h2>
              {editando
                ? tipo === 'empresa'
                  ? 'Editar empresa'
                  : 'Editar aspirante'
                : 'Crear usuario'}
            </h2>
            <button type="button" className="btn" onClick={cerrarForm}>
              Cancelar
            </button>
          </div>

          {!editando && (
            <div className="tabs">
              <button
                type="button"
                className={`tab${tipo === 'aspirante' ? ' activo' : ''}`}
                onClick={() => setTipo('aspirante')}
              >
                Aspirante
              </button>
              <button
                type="button"
                className={`tab${tipo === 'empresa' ? ' activo' : ''}`}
                onClick={() => setTipo('empresa')}
              >
                Empresa
              </button>
            </div>
          )}

          {tipo === 'aspirante' ? (
            <>
              <h3 className="seccion-auth">Cuenta de acceso</h3>
              <div className="fila">
                <CampoIcono
                  etiqueta="Correo"
                  tipo="email"
                  valor={aspirante.usuario}
                  autoCompletar="off"
                  placeholder="Tu correo"
                  requerido
                  cambio={(e) => setAspirante({ ...aspirante, usuario: e.target.value })}
                />
                <CampoContrasena
                  etiqueta={editando ? 'Nueva contrasena (opcional)' : 'Contrasena'}
                  valor={aspirante.contrasena}
                  textoAyuda="Minimo 8 caracteres, minusculas, mayusculas, numeros y signos o simbolos."
                  placeholder={editando ? 'Dejar en blanco para no cambiar' : 'Minimo 8 caracteres'}
                  requerido={!editando}
                  mensajeError={errorContrasena}
                  cambio={(e) => {
                    const valorNuevo = e.target.value
                    setAspirante({ ...aspirante, contrasena: valorNuevo })
                    if (errorContrasena && !validarContrasena(valorNuevo)) {
                      setErrorContrasena('')
                    }
                  }}
                />
              </div>
              {!editando && <FuerzaContrasena valor={aspirante.contrasena} />}
              <label className="campo-check">
                <input
                  type="checkbox"
                  checked={Boolean(aspirante.estadoRol)}
                  onChange={(e) => setAspirante({ ...aspirante, estadoRol: e.target.checked })}
                />
                Cuenta activa
              </label>

              <h3 className="seccion-auth">Datos personales</h3>
              <div className="fila">
                <label>
<span>Tipo documento <span className="requerido">*</span></span>
                  <select
                    value={aspirante.tipoDoc}
                    onChange={(e) => setAspirante({ ...aspirante, tipoDoc: e.target.value })}
                    required
                  >
                    <option value="" disabled>
                      Selecciona
                    </option>
                    {TIPOS_DOCUMENTO.map((doc) => (
                      <option key={doc} value={doc}>
                        {doc}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
<span>Numero documento <span className="requerido">*</span></span>
                  <input
                    type="number"
                    max="9999999999"
                    value={aspirante.numDoc}
                    onChange={(e) =>
                      setAspirante({ ...aspirante, numDoc: e.target.value.slice(0, 10) })
                    }
                    disabled={editando !== null}
                    required
                  />
                </label>
              </div>
              <div className="fila">
                <label>
<span>Primer nombre <span className="requerido">*</span></span>
                  <input
                    type="text"
                    value={aspirante.primerNombre}
                    onChange={(e) => setAspirante({ ...aspirante, primerNombre: e.target.value })}
                    required
                  />
                </label>
                <label>
                  Segundo nombre
                  <input
                    type="text"
                    value={aspirante.segundoNombre ?? ''}
                    onChange={(e) => setAspirante({ ...aspirante, segundoNombre: e.target.value })}
                  />
                </label>
              </div>
              <div className="fila">
                <label>
<span>Primer apellido <span className="requerido">*</span></span>
                  <input
                    type="text"
                    value={aspirante.primerApellido}
                    onChange={(e) => setAspirante({ ...aspirante, primerApellido: e.target.value })}
                    required
                  />
                </label>
                <label>
                  Segundo apellido
                  <input
                    type="text"
                    value={aspirante.segundoApellido ?? ''}
                    onChange={(e) => setAspirante({ ...aspirante, segundoApellido: e.target.value })}
                  />
                </label>
              </div>
              <div className="fila">
                <label>
<span>Celular <span className="requerido">*</span></span>
                  <input
                    type="number"
                    min="0"
                    max="9999999999"
                    value={aspirante.celular}
                    onChange={(e) =>
                      setAspirante({ ...aspirante, celular: e.target.value.slice(0, 10) })
                    }
                    required
                  />
                </label>
                <label>
<span>Direccion <span className="requerido">*</span></span>
                  <input
                    type="text"
                    value={aspirante.dirAsp}
                    onChange={(e) => setAspirante({ ...aspirante, dirAsp: e.target.value })}
                    required
                  />
                </label>
              </div>
            </>
          ) : (
            <>
              <h3 className="seccion-auth">Cuenta de acceso</h3>
              <div className="fila">
                <CampoIcono
                  etiqueta="Correo del representante"
                  tipo="email"
                  valor={empresa.usuario}
                  autoCompletar="off"
                  placeholder="Tu correo"
                  requerido
                  cambio={(e) => setEmpresa({ ...empresa, usuario: e.target.value })}
                />
                <CampoContrasena
                  etiqueta={editando ? 'Nueva contrasena (opcional)' : 'Contrasena'}
                  valor={empresa.contrasena}
                  textoAyuda="Minimo 8 caracteres, minusculas, mayusculas, numeros y signos o simbolos."
                  placeholder={editando ? 'Dejar en blanco para no cambiar' : 'Minimo 8 caracteres'}
                  requerido={!editando}
                  mensajeError={errorContrasena}
                  cambio={(e) => {
                    const valorNuevo = e.target.value
                    setEmpresa({ ...empresa, contrasena: valorNuevo })
                    if (errorContrasena && !validarContrasena(valorNuevo)) {
                      setErrorContrasena('')
                    }
                  }}
                />
              </div>
              {!editando && <FuerzaContrasena valor={empresa.contrasena} />}
              <label className="campo-check">
                <input
                  type="checkbox"
                  checked={Boolean(empresa.estadoRol)}
                  onChange={(e) => setEmpresa({ ...empresa, estadoRol: e.target.checked })}
                />
                Cuenta activa
              </label>

              <h3 className="seccion-auth">Datos de la empresa</h3>
              <div className="fila">
                <label>
<span>NIT <span className="requerido">*</span></span>
                  <input
                    type="number"
                    max="9999999999"
                    value={empresa.nitEmpresa}
                    onChange={(e) =>
                      setEmpresa({ ...empresa, nitEmpresa: e.target.value.slice(0, 10) })
                    }
                    disabled={editando !== null}
                    required
                  />
                </label>
                <label>
<span>Razon social <span className="requerido">*</span></span>
                  <input
                    type="text"
                    value={empresa.razonSocial}
                    onChange={(e) => setEmpresa({ ...empresa, razonSocial: e.target.value })}
                    required
                  />
                </label>
              </div>
              <div className="fila">
                <label>
<span>Telefono <span className="requerido">*</span></span>
                  <input
                    type="number"
                    min="0"
                    max="9999999999"
                    value={empresa.telefonoEmpresa}
                    onChange={(e) =>
                      setEmpresa({ ...empresa, telefonoEmpresa: e.target.value.slice(0, 10) })
                    }
                    required
                  />
                </label>
                <label>
                  Ciudad
                  <CiudadSelect
                    valor={empresa.ciudadEmpresa ?? ''}
                    cambio={(e) => setEmpresa({ ...empresa, ciudadEmpresa: e.target.value })}
                  />
                </label>
              </div>
              <label>
                Direccion
                <input
                  type="text"
                  value={empresa.direccionEmpresa ?? ''}
                  onChange={(e) => setEmpresa({ ...empresa, direccionEmpresa: e.target.value })}
                />
              </label>
              <label>
<span>Correo de la empresa <span className="requerido">*</span></span>
                <input
                  type="email"
                  value={empresa.correoEmpresa}
                  onChange={(e) => setEmpresa({ ...empresa, correoEmpresa: e.target.value })}
                  required
                />
              </label>

              {!editando && (
                <>
                  <h3 className="seccion-auth">Datos del representante legal</h3>
                  <div className="fila">
                    <label>
<span>Tipo documento <span className="requerido">*</span></span>
                      <select
                        value={empresa.repTipoDoc}
                        onChange={(e) => setEmpresa({ ...empresa, repTipoDoc: e.target.value })}
                        required
                      >
                        {TIPOS_DOCUMENTO.map((doc) => (
                          <option key={doc} value={doc}>
                            {doc}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
<span>Numero documento <span className="requerido">*</span></span>
                      <input
                        type="number"
                        max="9999999999"
                        value={empresa.repNumDoc}
                        onChange={(e) =>
                          setEmpresa({ ...empresa, repNumDoc: e.target.value.slice(0, 10) })
                        }
                        required
                      />
                    </label>
                  </div>
                  <div className="fila">
                    <label>
<span>Primer nombre <span className="requerido">*</span></span>
                      <input
                        type="text"
                        value={empresa.repPrimerNombre}
                        onChange={(e) => setEmpresa({ ...empresa, repPrimerNombre: e.target.value })}
                        required
                      />
                    </label>
                    <label>
                      Segundo nombre
                      <input
                        type="text"
                        value={empresa.repSegundoNombre}
                        onChange={(e) => setEmpresa({ ...empresa, repSegundoNombre: e.target.value })}
                      />
                    </label>
                  </div>
                  <div className="fila">
                    <label>
<span>Primer apellido <span className="requerido">*</span></span>
                      <input
                        type="text"
                        value={empresa.repPrimerApellido}
                        onChange={(e) => setEmpresa({ ...empresa, repPrimerApellido: e.target.value })}
                        required
                      />
                    </label>
                    <label>
                      Segundo apellido
                      <input
                        type="text"
                        value={empresa.repSegundoApellido}
                        onChange={(e) => setEmpresa({ ...empresa, repSegundoApellido: e.target.value })}
                      />
                    </label>
                  </div>
                  <div className="fila">
                    <label>
<span>Telefono <span className="requerido">*</span></span>
                      <input
                        type="number"
                        min="0"
                        max="9999999999"
                        value={empresa.repTelefono}
                        onChange={(e) =>
                          setEmpresa({ ...empresa, repTelefono: e.target.value.slice(0, 10) })
                        }
                        required
                      />
                    </label>
                    <label>
<span>Direccion <span className="requerido">*</span></span>
                      <input
                        type="text"
                        value={empresa.repDireccion}
                        onChange={(e) => setEmpresa({ ...empresa, repDireccion: e.target.value })}
                        required
                      />
                    </label>
                  </div>
                </>
              )}
            </>
          )}

          <div className="acciones">
            <button type="submit" className="btn btn-primary" disabled={guardando}>
              {guardando ? 'Guardando...' : editando ? 'Guardar cambios' : 'Crear usuario'}
            </button>
          </div>
        </form>
      )}

      {!cargando && (
        <>
          <div className="filtros">
            {[
              { id: 'todos', label: 'Todos' },
              { id: 'aspirante', label: 'Aspirantes' },
              { id: 'empresa', label: 'Empresas' },
            ].map((opcion) => (
              <button
                key={opcion.id}
                type="button"
                className={`tab${filtro === opcion.id ? ' activo' : ''}`}
                onClick={() => setFiltro(opcion.id)}
              >
                {opcion.label}
              </button>
            ))}
          </div>

          <div className="tabla-wrap">
            <table className="tabla">
              <thead>
                <tr>
                  <th>Usuario</th>
                  <th>Rol</th>
                  <th>Documento / NIT</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {visibles.map((usuario) => (
                  <tr key={usuario.idRol}>
                    <td>{usuario.usuario}</td>
                    <td>{etiquetaRol[usuario.tipoRol] ?? usuario.tipoRol}</td>
                    <td>{usuario.numDoc ?? usuario.nitEmpresa ?? '-'}</td>
                    <td>
                      {usuario.estadoRol ? <span className="badge verde">Activo</span>
                        : <span className="badge rojo">Inactivo</span>}
                    </td>
                    <td>
                      {usuario.tipoRol === 'admin' ? (
                        <span className="badge gris">Sin acciones</span>
                      ) : (
                        <div className="acciones celda-acciones">
                          <button
                            type="button"
                            className="btn"
                            onClick={() => cambiarEstado(usuario.idRol, usuario.estadoRol)}
                          >
                            {usuario.estadoRol ? 'Desactivar' : 'Activar'}
                          </button>
                          <button
                            type="button"
                            className="btn"
                            onClick={() => abrirEditar(usuario)}
                          >
                            Editar
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
                {visibles.length === 0 && (
                  <tr>
                    <td colSpan="5">No hay usuarios con ese filtro.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

    </div>
  )
}

const etiquetasFuerza = ['', 'Muy debil', 'Debil', 'Media', 'Fuerte', 'Muy fuerte']

function FuerzaContrasena({ valor }) {
  const nivel = fuerzaContrasena(valor)
  const etiqueta = etiquetasFuerza[nivel]

  return (
    <div className="pass-meter" aria-live="polite">
      {valor && (
        <>
          <div className={`pass-barras nivel-${nivel}`}>
            {[1, 2, 3, 4, 5].map((i) => (
              <span key={i} className={`pass-barra${i <= nivel ? ' llena' : ''}`} />
            ))}
          </div>
          <span className={`pass-leyenda nivel-${nivel}`}>Fortaleza: {etiqueta}</span>
        </>
      )}
    </div>
  )
}

export default AdminDashboard