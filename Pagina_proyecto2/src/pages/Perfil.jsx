import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import Modal from '../components/Modal'
import * as perfilService from '../services/perfilService'
import * as adminService from '../services/adminService'
import { unirCiudadDireccion } from '../lib/constantes'
import { mensajeError, validarNoNegativos } from '../lib/errores'
import CiudadSelect from '../components/CiudadSelect'

function Perfil() {
  const { user } = useAuth()
  const [aspirante, setAspirante] = useState(null)
  const [empresa, setEmpresa] = useState(null)
  const [admin, setAdmin] = useState(null)
  const [editandoAdmin, setEditandoAdmin] = useState(false)
  const [adminEdit, setAdminEdit] = useState(null)
  const [hojaVida, setHojaVida] = useState(null)
  const [archivo, setArchivo] = useState(null)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [cargando, setCargando] = useState(true)
  const [editandoEmpresa, setEditandoEmpresa] = useState(false)
  const [empresaRespaldo, setEmpresaRespaldo] = useState(null)
  const [editandoAspirante, setEditandoAspirante] = useState(false)
  const [aspiranteRespaldo, setAspiranteRespaldo] = useState(null)
  const [confirmandoBorrarHv, setConfirmandoBorrarHv] = useState(false)

  useEffect(() => {
    void (async () => {
      try {
        if (user.tipoRol === 'aspirante') {
          const data = await perfilService.getAspirante(user.numDoc)
          setAspirante(data)
          const hv = await perfilService.obtenerHojaVida(user.numDoc)
          setHojaVida(hv)
        } else if (user.tipoRol === 'empresa') {
          setEmpresa(await perfilService.getEmpresa(user.nitEmpresa))
        } else if (user.tipoRol === 'admin') {
          setAdmin(await adminService.getPerfil())
        }
      } catch (err) {
        setError(mensajeError(err))
      } finally {
        setCargando(false)
      }
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const guardarAspirante = async (e) => {
    e.preventDefault()
    setError('')
    setMensaje('')

    const invalido = validarNoNegativos({ 'Celular': aspirante.celular })
    if (invalido) {
      setError(`El campo "${invalido}" no puede ser un numero negativo (no uses el signo -)`)
      return
    }

    try {
      await perfilService.updateAspirante(user.numDoc, {
        ...aspirante,
        celular: Number(aspirante.celular),
      })
      setEditandoAspirante(false)
      setAspiranteRespaldo(null)
      setMensaje('Perfil actualizado')
    } catch (err) {
      setError(mensajeError(err))
    }
  }

  const guardarEmpresa = async (e) => {
    e.preventDefault()
    setError('')
    setMensaje('')

    const invalido = validarNoNegativos({ 'Telefono': empresa.telefonoEmpresa })
    if (invalido) {
      setError(`El campo "${invalido}" no puede ser un numero negativo (no uses el signo -)`)
      return
    }

    try {
      await perfilService.updateEmpresa(user.nitEmpresa, {
        ...empresa,
        telefonoEmpresa: Number(empresa.telefonoEmpresa),
        direccionEmpresa: unirCiudadDireccion(empresa.ciudadEmpresa, empresa.direccionEmpresa),
      })
      setEditandoEmpresa(false)
      setEmpresaRespaldo(null)
      setMensaje('Perfil actualizado')
    } catch (err) {
      setError(mensajeError(err))
    }
  }

  const guardarAdmin = async (e) => {
    e.preventDefault()
    setError('')
    setMensaje('')
    try {
      await adminService.actualizarPerfil({
        primerNombre: adminEdit.primerNombre,
        segundoNombre: adminEdit.segundoNombre ?? null,
        primerApellido: adminEdit.primerApellido,
        segundoApellido: adminEdit.segundoApellido ?? null,
        celular: Number(adminEdit.celular) || 0,
        direccion: adminEdit.dirAsp,
        correo: adminEdit.correo,
      })
      setAdmin(await adminService.getPerfil())
      setEditandoAdmin(false)
      setAdminEdit(null)
      setMensaje('Perfil actualizado')
    } catch (err) {
      setError(mensajeError(err))
    }
  }

  const subirArchivo = async (e) => {
    e.preventDefault()
    if (!archivo) return
    setError('')
    setMensaje('')
    try {
      const data = await perfilService.subirHojaVida(user.numDoc, archivo)
      setHojaVida(data)
      setArchivo(null)
      setMensaje('Hoja de vida subida correctamente')
    } catch (err) {
      setError(mensajeError(err))
    }
  }

  const eliminarArchivo = async () => {
    setConfirmandoBorrarHv(false)
    setError('')
    setMensaje('')
    try {
      await perfilService.eliminarHojaVida(user.numDoc)
      setHojaVida(null)
      setMensaje('Hoja de vida eliminada')
    } catch (err) {
      setError(mensajeError(err))
    }
  }

  if (cargando) return <div className="contenedor"><p>Cargando perfil...</p></div>

  return (
    <div className="contenedor perfil">
      <h1>Mi perfil</h1>

      {error && <p className="error">{error}</p>}
      {mensaje && <p className="exito">{mensaje}</p>}

      {user.tipoRol === 'aspirante' && aspirante && (
        <>
          {!editandoAspirante ? (
            <div className="card">
              <h2>Datos personales</h2>
              <div className="info-datos">
                <p>
                  <strong>Tipo documento:</strong> {aspirante.tipoDoc}
                </p>
                <p>
                  <strong>Numero documento:</strong> {aspirante.numDoc}
                </p>
                <p>
                  <strong>Primer nombre:</strong> {aspirante.primerNombre}
                </p>
                <p>
                  <strong>Segundo nombre:</strong> {aspirante.segundoNombre ?? '-'}
                </p>
                <p>
                  <strong>Primer apellido:</strong> {aspirante.primerApellido}
                </p>
                <p>
                  <strong>Segundo apellido:</strong> {aspirante.segundoApellido ?? '-'}
                </p>
                <p>
                  <strong>Celular:</strong> {aspirante.celular}
                </p>
                <p>
                  <strong>Direccion:</strong> {aspirante.dirAsp}
                </p>
                <p>
                  <strong>Correo:</strong> {aspirante.correoAsp}
                </p>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setAspiranteRespaldo(aspirante)
                  setEditandoAspirante(true)
                }}
              >
                Editar
              </button>
            </div>
          ) : (
            <form className="card" onSubmit={guardarAspirante}>
              <h2>Editar datos personales</h2>
              <div className="fila">
                <label>
                  Numero documento
                  <input type="number" value={aspirante.numDoc} disabled />
                </label>
                <label>
<span>Primer nombre <span className="requerido">*</span></span>
                  <input
                    type="text"
                    value={aspirante.primerNombre}
                    onChange={(e) => setAspirante({ ...aspirante, primerNombre: e.target.value })}
                    required
                  />
                </label>
              </div>
              <div className="fila">
                <label>
                  Segundo nombre
                  <input
                    type="text"
                    value={aspirante.segundoNombre ?? ''}
                    onChange={(e) => setAspirante({ ...aspirante, segundoNombre: e.target.value })}
                  />
                </label>
                <label>
<span>Primer apellido <span className="requerido">*</span></span>
                  <input
                    type="text"
                    value={aspirante.primerApellido}
                    onChange={(e) => setAspirante({ ...aspirante, primerApellido: e.target.value })}
                    required
                  />
                </label>
              </div>
              <div className="fila">
                <label>
                  Segundo apellido
                  <input
                    type="text"
                    value={aspirante.segundoApellido ?? ''}
                    onChange={(e) => setAspirante({ ...aspirante, segundoApellido: e.target.value })}
                  />
                </label>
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
              </div>
              <label>
<span>Direccion <span className="requerido">*</span></span>
                <input
                  type="text"
                  value={aspirante.dirAsp}
                  onChange={(e) => setAspirante({ ...aspirante, dirAsp: e.target.value })}
                  required
                />
              </label>
              <label>
<span>Correo <span className="requerido">*</span></span>
                <input
                  type="email"
                  value={aspirante.correoAsp}
                  onChange={(e) => setAspirante({ ...aspirante, correoAsp: e.target.value })}
                  required
                />
              </label>
              <div className="acciones">
                <button type="submit" className="btn btn-primary">
                  Guardar cambios
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    setAspirante(aspiranteRespaldo)
                    setAspiranteRespaldo(null)
                    setEditandoAspirante(false)
                  }}
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}

          <form className="card" onSubmit={subirArchivo}>
            <h2>Hoja de vida</h2>
            {hojaVida ? (
              <>
                <p className="exito">Hoja de vida subida correctamente.</p>
                <div className="info-archivo">
                  <p>
                    <strong>Archivo actual:</strong> {hojaVida.nombreArchivo}
                  </p>
                  <div className="acciones">
                    <button
                      type="button"
                      className="btn"
                      onClick={() => {
                        const token = localStorage.getItem('token')
                        fetch(`/api/aspirantes/${user.numDoc}/hoja-vida/descargar`, {
                          headers: { Authorization: `Bearer ${token}` },
                        })
                          .then((resp) => resp.blob())
                          .then((blob) => {
                            const url = URL.createObjectURL(blob)
                            const enlace = document.createElement('a')
                            enlace.href = url
                            enlace.download = hojaVida.nombreArchivo
                            enlace.click()
                            URL.revokeObjectURL(url)
                          })
                      }}
                    >
                      Descargar
                    </button>
                    <button
                      type="button"
                      className="btn btn-peligro"
                      onClick={() => setConfirmandoBorrarHv(true)}
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <p className="error">
                No has subido tu hoja de vida. Subela para que las empresas puedan revisarla.
              </p>
            )}
            <label>
              Seleccionar archivo (PDF, DOC o DOCX)
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={(e) => setArchivo(e.target.files[0])}
              />
            </label>
            <button type="submit" className="btn btn-primary" disabled={!archivo}>
              Subir hoja de vida
            </button>
          </form>
        </>
      )}

      {user.tipoRol === 'empresa' && empresa && (
        <>
          {!editandoEmpresa ? (
            <div className="card">
              <h2>Datos de la empresa</h2>
              <div className="info-datos">
                <p>
                  <strong>NIT:</strong> {empresa.nitEmpresa}
                </p>
                <p>
                  <strong>Razon social:</strong> {empresa.razonSocial}
                </p>
                <p>
                  <strong>Telefono:</strong> {empresa.telefonoEmpresa}
                </p>
                <p>
                  <strong>Direccion:</strong> {empresa.direccionEmpresa ?? '-'}
                </p>
                <p>
                  <strong>Correo:</strong> {empresa.correoEmpresa}
                </p>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setEmpresaRespaldo(empresa)
                  setEditandoEmpresa(true)
                }}
              >
                Editar
              </button>
            </div>
          ) : (
            <form className="card" onSubmit={guardarEmpresa}>
              <h2>Editar datos de la empresa</h2>
              <div className="fila">
                <label>
                  NIT
                  <input type="number" value={empresa.nitEmpresa} disabled />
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
<span>Correo <span className="requerido">*</span></span>
                <input
                  type="email"
                  value={empresa.correoEmpresa}
                  onChange={(e) => setEmpresa({ ...empresa, correoEmpresa: e.target.value })}
                  required
                />
              </label>
              <div className="acciones">
                <button type="submit" className="btn btn-primary">
                  Guardar cambios
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    setEmpresa(empresaRespaldo)
                    setEmpresaRespaldo(null)
                    setEditandoEmpresa(false)
                  }}
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}
        </>
      )}

      {user.tipoRol === 'admin' && admin && (
        <>
          {!editandoAdmin ? (
            <div className="card">
              <h2>Datos del administrador</h2>
              <div className="info-datos">
                <p>
                  <strong>Usuario:</strong> {admin.usuario}
                </p>
                <p>
                  <strong>Rol:</strong> Administrador
                </p>
                <p>
                  <strong>Estado:</strong> {admin.estadoRol ? 'Activo' : 'Inactivo'}
                </p>
                {admin.nombreCompleto && (
                  <p>
                    <strong>Nombre:</strong> {admin.nombreCompleto}
                  </p>
                )}
                {admin.tipoDoc && admin.numDoc && (
                  <p>
                    <strong>Documento:</strong> {admin.tipoDoc} {admin.numDoc}
                  </p>
                )}
                {admin.celular && (
                  <p>
                    <strong>Celular:</strong> {admin.celular}
                  </p>
                )}
                {admin.direccion && (
                  <p>
                    <strong>Direccion:</strong> {admin.direccion}
                  </p>
                )}
                {admin.correo && (
                  <p>
                    <strong>Correo:</strong> {admin.correo}
                  </p>
                )}
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={async () => {
                  try {
                    const datos = await perfilService.getAspirante(user.numDoc)
                    setAdminEdit({
                      primerNombre: datos.primerNombre,
                      segundoNombre: datos.segundoNombre,
                      primerApellido: datos.primerApellido,
                      segundoApellido: datos.segundoApellido,
                      celular: datos.celular,
                      dirAsp: datos.dirAsp,
                      correo: datos.correoAsp,
                    })
                    setEditandoAdmin(true)
                  } catch (err) {
                    setError(mensajeError(err))
                  }
                }}
              >
                Editar
              </button>
            </div>
          ) : (
            <form className="card" onSubmit={guardarAdmin}>
              <h2>Editar datos del administrador</h2>
              <div className="fila">
                <label>
<span>Primer nombre <span className="requerido">*</span></span>
                  <input
                    type="text"
                    value={adminEdit.primerNombre ?? ''}
                    onChange={(e) => setAdminEdit({ ...adminEdit, primerNombre: e.target.value })}
                    required
                  />
                </label>
                <label>
                  Segundo nombre
                  <input
                    type="text"
                    value={adminEdit.segundoNombre ?? ''}
                    onChange={(e) => setAdminEdit({ ...adminEdit, segundoNombre: e.target.value })}
                  />
                </label>
              </div>
              <div className="fila">
                <label>
<span>Primer apellido <span className="requerido">*</span></span>
                  <input
                    type="text"
                    value={adminEdit.primerApellido ?? ''}
                    onChange={(e) => setAdminEdit({ ...adminEdit, primerApellido: e.target.value })}
                    required
                  />
                </label>
                <label>
                  Segundo apellido
                  <input
                    type="text"
                    value={adminEdit.segundoApellido ?? ''}
                    onChange={(e) => setAdminEdit({ ...adminEdit, segundoApellido: e.target.value })}
                  />
                </label>
              </div>
              <label>
<span>Celular <span className="requerido">*</span></span>
                <input
                  type="number"
                  min="0"
                  max="9999999999"
                  value={adminEdit.celular ?? ''}
                  onChange={(e) =>
                    setAdminEdit({ ...adminEdit, celular: e.target.value.slice(0, 10) })
                  }
                  required
                />
              </label>
              <label>
                Direccion
                <input
                  type="text"
                  value={adminEdit.dirAsp ?? ''}
                  onChange={(e) => setAdminEdit({ ...adminEdit, dirAsp: e.target.value })}
                />
              </label>
              <label>
<span>Correo <span className="requerido">*</span></span>
                <input
                  type="email"
                  value={adminEdit.correo ?? ''}
                  onChange={(e) => setAdminEdit({ ...adminEdit, correo: e.target.value })}
                  required
                />
              </label>
              <div className="acciones">
                <button type="submit" className="btn btn-primary">
                  Guardar cambios
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    setEditandoAdmin(false)
                    setAdminEdit(null)
                  }}
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}
        </>
      )}

      <Modal
        abierto={confirmandoBorrarHv}
        titulo="Eliminar hoja de vida"
        mensaje="Seguro que deseas eliminar tu hoja de vida?"
        textoConfirmar="Si, eliminar"
        textoCancelar="Cancelar"
        onConfirmar={eliminarArchivo}
        onCancelar={() => setConfirmandoBorrarHv(false)}
      />
    </div>
  )
}

export default Perfil