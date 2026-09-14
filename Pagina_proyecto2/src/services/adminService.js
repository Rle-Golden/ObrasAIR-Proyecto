import api from './api'

export const listarUsuarios = async () => {
  const { data } = await api.get('/admin/usuarios')
  return data
}

export const crearAspirante = async (datos) => {
  const { data } = await api.post('/admin/usuarios/aspirante', datos)
  return data
}

export const crearEmpresa = async (datos) => {
  const { data } = await api.post('/admin/usuarios/empresa', datos)
  return data
}

export const actualizarUsuario = async (idRol, datos) => {
  const { data } = await api.put(`/admin/usuarios/${idRol}`, datos)
  return data
}

export const cambiarEstadoUsuario = async (idRol, estadoRol) => {
  const { data } = await api.put(`/admin/usuarios/${idRol}/estado`, { estadoRol })
  return data
}

export const getPerfil = async () => {
  const { data } = await api.get('/admin/perfil')
  return data
}

export const actualizarPerfil = async (datos) => {
  const { data } = await api.put('/admin/perfil', datos)
  return data
}

export const listarAspirantes = async () => {
  const { data } = await api.get('/admin/aspirantes')
  return data
}

export const listarEmpresas = async () => {
  const { data } = await api.get('/admin/empresas')
  return data
}

export const cambiarEstadoEmpresa = async (nitEmpresa, estadoRol) => {
  const { data } = await api.put(`/admin/empresas/${nitEmpresa}/estado`, { estadoRol })
  return data
}

export const listarOfertas = async () => {
  const { data } = await api.get('/admin/ofertas')
  return data
}

export const eliminarOferta = async (idOferta) => {
  const { data } = await api.delete(`/admin/ofertas/${idOferta}`)
  return data
}

export const listarPostulaciones = async () => {
  const { data } = await api.get('/admin/postulaciones')
  return data
}

export const eliminarPostulacion = async (idPostulacion) => {
  const { data } = await api.delete(`/admin/postulaciones/${idPostulacion}`)
  return data
}