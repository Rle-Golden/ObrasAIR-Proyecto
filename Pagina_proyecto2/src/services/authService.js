import api from './api'

export const login = async (usuario, contrasena) => {
  const { data } = await api.post('/auth/login', { usuario, contrasena })
  return data
}

export const registrarAspirante = async (datos) => {
  const { data } = await api.post('/auth/registro/aspirante', datos)
  return data
}

export const registrarEmpresa = async (datos) => {
  const { data } = await api.post('/auth/registro/empresa', datos)
  return data
}