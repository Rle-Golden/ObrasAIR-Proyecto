import api from './api'

export const solicitarCodigo = async (usuario) => {
  const { data } = await api.post('/recuperacion/solicitar', { usuario })
  return data
}

export const restablecerContrasena = async (usuario, codigo, nuevaContrasena) => {
  const { data } = await api.post('/recuperacion/restablecer', {
    usuario,
    codigo,
    nuevaContrasena,
  })
  return data
}