import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import * as authService from '../services/authService'
import { TIPOS_DOCUMENTO, unirCiudadDireccion } from '../lib/constantes'
import { mensajeError, validarNoNegativos, validarContrasena, fuerzaContrasena } from '../lib/errores'
import CampoContrasena from '../components/CampoContrasena'
import CampoIcono from '../components/CampoIcono'
import CiudadSelect from '../components/CiudadSelect'

const formVacio = {
  usuario: '',
  contrasena: '',
  correoAsp: '',
  tipoDoc: TIPOS_DOCUMENTO[0],
  numDoc: '',
  primerNombre: '',
  segundoNombre: '',
  primerApellido: '',
  segundoApellido: '',
  celular: '',
  dirAsp: '',
}

const empresaVacia = {
  usuario: '',
  contrasena: '',
  correoEmpresa: '',
  nitEmpresa: '',
  razonSocial: '',
  telefonoEmpresa: '',
  ciudadEmpresa: '',
  direccionEmpresa: '',
  repTipoDoc: TIPOS_DOCUMENTO[0],
  repNumDoc: '',
  repPrimerNombre: '',
  repSegundoNombre: '',
  repPrimerApellido: '',
  repSegundoApellido: '',
  repTelefono: '',
  repDireccion: '',
}

const CAMPO_POR_MENSAJE = {
  'El correo ya esta registrado': 'usuario',
  'El numero de documento ya esta registrado': 'numDoc',
  'El NIT ya esta registrado': 'nitEmpresa',
  'El documento del representante ya esta registrado': 'repNumDoc',
}

const CAMPO_POR_NUMERICO = {
  'Numero de documento': 'numDoc',
  Celular: 'celular',
  NIT: 'nitEmpresa',
  Telefono: 'telefonoEmpresa',
  'Documento del representante': 'repNumDoc',
  'Telefono del representante': 'repTelefono',
}

function Registro() {
  const [tipo, setTipo] = useState('aspirante')
  const [aspirante, setAspirante] = useState(formVacio)
  const [empresa, setEmpresa] = useState(empresaVacia)
  const [error, setError] = useState('')
  const [exito, setExito] = useState('')
  const [cargando, setCargando] = useState(false)
  const [errorContrasena, setErrorContrasena] = useState('')
  const [camposError, setCamposError] = useState({})
  const navigate = useNavigate()

  useEffect(() => {
    const campo = Object.keys(camposError).find((k) => camposError[k])
    if (!campo) return
    const elemento = document.getElementById(`campo-${campo}`)
    if (elemento) elemento.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [camposError])

  const limpiarCampo = (campo) => {
    setCamposError((prev) => {
      if (!prev[campo]) return prev
      const nuevo = { ...prev }
      delete nuevo[campo]
      return nuevo
    })
  }

  const marcarCampo = (campo) => {
    if (campo) setCamposError({ [campo]: true })
  }

  const claseCampo = (campo) => (camposError[campo] ? 'campo-invalido' : '')

  const enviar = async (e) => {
    e.preventDefault()
    setError('')
    setExito('')
    setCamposError({})

    const camposNumericos = tipo === 'aspirante'
      ? { 'Numero de documento': aspirante.numDoc, 'Celular': aspirante.celular }
      : {
        'NIT': empresa.nitEmpresa,
        'Telefono': empresa.telefonoEmpresa,
        'Documento del representante': empresa.repNumDoc,
        'Telefono del representante': empresa.repTelefono,
      }
    const invalido = validarNoNegativos(camposNumericos)
    if (invalido) {
      setError(`El campo "${invalido}" no puede ser un numero negativo (no uses el signo -)`)
      marcarCampo(CAMPO_POR_NUMERICO[invalido])
      return
    }

    const contrasena = tipo === 'aspirante' ? aspirante.contrasena : empresa.contrasena
    const errorPassword = validarContrasena(contrasena)
    if (errorPassword) {
      setErrorContrasena(errorPassword)
      setError(errorPassword)
      marcarCampo('contrasena')
      return
    }
    setErrorContrasena('')

    setCargando(true)
    try {
      if (tipo === 'aspirante') {
        const datos = {
          ...aspirante,
          numDoc: Number(aspirante.numDoc) || null,
          celular: Number(aspirante.celular) || null,
          correoAsp: aspirante.usuario,
        }
        await authService.registrarAspirante(datos)
        navigate('/login', {
          state: { registrado: true, usuario: aspirante.usuario, contrasena: aspirante.contrasena },
        })
      } else {
        const datos = {
          ...empresa,
          nitEmpresa: Number(empresa.nitEmpresa) || null,
          telefonoEmpresa: Number(empresa.telefonoEmpresa) || null,
          direccionEmpresa: unirCiudadDireccion(empresa.ciudadEmpresa, empresa.direccionEmpresa),
          repNumDoc: Number(empresa.repNumDoc) || null,
          repTelefono: Number(empresa.repTelefono) || null,
          repDireccion: empresa.repDireccion || empresa.direccionEmpresa,
        }
        await authService.registrarEmpresa(datos)
        navigate('/login', {
          state: { registrado: true, usuario: empresa.usuario, contrasena: empresa.contrasena },
        })
      }
    } catch (err) {
      const mensajeErrorActual = mensajeError(err)
      setError(mensajeErrorActual)
      const campo = CAMPO_POR_MENSAJE[mensajeErrorActual]
      if (campo) {
        marcarCampo(campo)
      } else {
        requestAnimationFrame(() => {
          document.querySelector('.error')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        })
      }
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="card auth-card registro-card">
        <div className="auth-logo">
          <Link to="/" className="auth-logo-enlace">
            <img src="/logo.jpg" alt="ObrasAir" className="auth-logo-img" />
          </Link>
          <h1>Crear cuenta</h1>
          <p className="subtitulo">
            Registrate y encuentra el personal ideal o tu proximo trabajo
          </p>
        </div>

        {exito && <p className="exito">{exito}</p>}

        <div className="tabs">
          <button
            type="button"
            className={tipo === 'aspirante' ? 'tab activo' : 'tab'}
            onClick={() => {
              setTipo('aspirante')
              setErrorContrasena('')
              setCamposError({})
            }}
          >
            Soy aspirante
          </button>
          <button
            type="button"
            className={tipo === 'empresa' ? 'tab activo' : 'tab'}
            onClick={() => {
              setTipo('empresa')
              setErrorContrasena('')
              setCamposError({})
            }}
          >
            Soy empresa
          </button>
        </div>

        <form onSubmit={enviar} autoComplete="off">
          {tipo === 'aspirante' ? (
            <>
              <h3 className="seccion-auth">Cuenta de acceso</h3>
              <CampoIcono
                etiqueta="Correo"
                tipo="email"
                valor={aspirante.usuario}
                autoCompletar="off"
                placeholder="Tu correo"
                requerido
                id="campo-usuario"
                invalido={Boolean(camposError.usuario)}
                cambio={(e) => {
                  setAspirante({ ...aspirante, usuario: e.target.value })
                  limpiarCampo('usuario')
                }}
              />
              <CampoContrasena
                etiqueta="Contrasena"
                valor={aspirante.contrasena}
                textoAyuda="Minimo 8 caracteres, minusculas, mayusculas, numeros y signos o simbolos."
                autoCompletar="new-password"
                requerido
                mensajeError={errorContrasena}
                id="campo-contrasena"
                invalido={Boolean(camposError.contrasena)}
                cambio={(e) => {
                  const valorNuevo = e.target.value
                  setAspirante({ ...aspirante, contrasena: valorNuevo })
                  limpiarCampo('contrasena')
                  if (errorContrasena && !validarContrasena(valorNuevo)) {
                    setErrorContrasena('')
                  }
                }}
              />
              <FuerzaContrasena valor={aspirante.contrasena} />
              <h3 className="seccion-auth">Datos personales</h3>
              <div className="fila">
                <label>
                  Tipo documento
                  <select
                    value={aspirante.tipoDoc}
                    onChange={(e) => setAspirante({ ...aspirante, tipoDoc: e.target.value })}
                  >
                    {TIPOS_DOCUMENTO.map((tipoDoc) => (
                      <option key={tipoDoc} value={tipoDoc}>
                        {tipoDoc}
                      </option>
                    ))}
                  </select>
                </label>
                <label id="campo-numDoc" className={claseCampo('numDoc')}>
<span>Numero de documento <span className="requerido">*</span></span>
                  <input
                    type="number"
                    min="0"
                    max="9999999999"
                    value={aspirante.numDoc}
                    onChange={(e) => {
                      setAspirante({ ...aspirante, numDoc: e.target.value.slice(0, 10) })
                      limpiarCampo('numDoc')
                    }}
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
                    value={aspirante.segundoNombre}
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
                    value={aspirante.segundoApellido}
                    onChange={(e) => setAspirante({ ...aspirante, segundoApellido: e.target.value })}
                  />
                </label>
              </div>
              <div className="fila">
                <label id="campo-celular" className={claseCampo('celular')}>
<span>Celular <span className="requerido">*</span></span>
                  <input
                    type="number"
                    min="0"
                    max="9999999999"
                    value={aspirante.celular}
                    onChange={(e) => {
                      setAspirante({ ...aspirante, celular: e.target.value.slice(0, 10) })
                      limpiarCampo('celular')
                    }}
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
              <CampoIcono
                etiqueta="Correo del representante"
                tipo="email"
                valor={empresa.usuario}
                autoCompletar="off"
                placeholder="Tu correo"
                requerido
                id="campo-usuario"
                invalido={Boolean(camposError.usuario)}
                cambio={(e) => {
                  setEmpresa({ ...empresa, usuario: e.target.value })
                  limpiarCampo('usuario')
                }}
              />
              <CampoContrasena
                etiqueta="Contrasena"
                valor={empresa.contrasena}
                textoAyuda="Minimo 8 caracteres, minusculas, mayusculas, numeros y signos o simbolos."
                autoCompletar="new-password"
                requerido
                mensajeError={errorContrasena}
                id="campo-contrasena"
                invalido={Boolean(camposError.contrasena)}
                cambio={(e) => {
                  const valorNuevo = e.target.value
                  setEmpresa({ ...empresa, contrasena: valorNuevo })
                  limpiarCampo('contrasena')
                  if (errorContrasena && !validarContrasena(valorNuevo)) {
                    setErrorContrasena('')
                  }
                }}
              />
              <FuerzaContrasena valor={empresa.contrasena} />
              <h3 className="seccion-auth">Datos de la empresa</h3>
              <div className="fila">
                <label id="campo-nitEmpresa" className={claseCampo('nitEmpresa')}>
<span>NIT <span className="requerido">*</span></span>
                  <input
                    type="number"
                    min="0"
                    max="9999999999"
                    value={empresa.nitEmpresa}
                    onChange={(e) => {
                      setEmpresa({ ...empresa, nitEmpresa: e.target.value.slice(0, 10) })
                      limpiarCampo('nitEmpresa')
                    }}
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
<span>Correo de la empresa <span className="requerido">*</span></span>
                  <input
                    type="email"
                    value={empresa.correoEmpresa}
                    onChange={(e) => setEmpresa({ ...empresa, correoEmpresa: e.target.value })}
                    required
                  />
                </label>
                <label id="campo-telefonoEmpresa" className={claseCampo('telefonoEmpresa')}>
<span>Telefono <span className="requerido">*</span></span>
                  <input
                    type="number"
                    min="0"
                    max="9999999999"
                    value={empresa.telefonoEmpresa}
                    onChange={(e) => {
                      setEmpresa({ ...empresa, telefonoEmpresa: e.target.value.slice(0, 10) })
                      limpiarCampo('telefonoEmpresa')
                    }}
                    required
                  />
                </label>
              </div>
              <div className="fila">
                <label>
<span>Ciudad <span className="requerido">*</span></span>
                  <CiudadSelect
                    valor={empresa.ciudadEmpresa}
                    requerido
                    cambio={(e) => setEmpresa({ ...empresa, ciudadEmpresa: e.target.value })}
                  />
                </label>
                <label>
<span>Direccion <span className="requerido">*</span></span>
                  <input
                    type="text"
                    value={empresa.direccionEmpresa}
                    onChange={(e) => setEmpresa({ ...empresa, direccionEmpresa: e.target.value })}
                    required
                  />
                </label>
              </div>
              <h3 className="seccion-auth">Datos del representante legal</h3>
              <div className="fila">
                <label>
<span>Tipo documento <span className="requerido">*</span></span>
                  <select
                    value={empresa.repTipoDoc}
                    onChange={(e) => setEmpresa({ ...empresa, repTipoDoc: e.target.value })}
                    required
                  >
                    {TIPOS_DOCUMENTO.map((tipoDoc) => (
                      <option key={tipoDoc} value={tipoDoc}>
                        {tipoDoc}
                      </option>
                    ))}
                  </select>
                </label>
                <label id="campo-repNumDoc" className={claseCampo('repNumDoc')}>
<span>Numero de documento <span className="requerido">*</span></span>
                  <input
                    type="number"
                    min="0"
                    max="9999999999"
                    value={empresa.repNumDoc}
                    onChange={(e) => {
                      setEmpresa({ ...empresa, repNumDoc: e.target.value.slice(0, 10) })
                      limpiarCampo('repNumDoc')
                    }}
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
                <label id="campo-repTelefono" className={claseCampo('repTelefono')}>
<span>Telefono <span className="requerido">*</span></span>
                  <input
                    type="number"
                    min="0"
                    max="9999999999"
                    value={empresa.repTelefono}
                    onChange={(e) => {
                      setEmpresa({ ...empresa, repTelefono: e.target.value.slice(0, 10) })
                      limpiarCampo('repTelefono')
                    }}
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

          {error && <p className="error">{error}</p>}

          <button type="submit" className="btn btn-primary" disabled={cargando}>
            {cargando ? 'Registrando...' : 'Registrarme'}
          </button>

          <div className="auth-divisor" />

          <div className="auth-enlaces">
            <p className="enlace">
              Ya tienes cuenta? <Link to="/login">Inicia sesion</Link>
            </p>
          </div>
        </form>
      </div>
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

export default Registro