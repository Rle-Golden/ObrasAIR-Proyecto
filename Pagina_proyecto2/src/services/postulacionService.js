import api from './api'

export const postularAOferta = async (idOferta, numDoc) => {
  const { data } = await api.post(`/postulaciones/${idOferta}`, null, {
    params: { numDoc },
  })
  return data
}

export const cambiarEstadoPostulacion = async (idPostulacion, estadoPostulacion) => {
  const { data } = await api.put(`/postulaciones/${idPostulacion}/estado`, {
    estadoPostulacion,
  })
  return data
}

export const eliminarPostulacion = async (idPostulacion) => {
  const { data } = await api.delete(`/postulaciones/${idPostulacion}`)
  return data
}

export const listarPostulacionesAspirante = async (numDoc) => {
  const { data } = await api.get(`/aspirantes/${numDoc}/postulaciones`)
  return data
}

export const listarPostulacionesEmpresa = async (nit) => {
  const { data } = await api.get(`/empresas/${nit}/postulaciones`)
  return data
}