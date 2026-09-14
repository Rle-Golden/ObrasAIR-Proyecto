import api from './api'

export const getAspirante = async (numDoc) => {
  const { data } = await api.get(`/aspirantes/${numDoc}`)
  return data
}

export const updateAspirante = async (numDoc, datos) => {
  const { data } = await api.put(`/aspirantes/${numDoc}`, datos)
  return data
}

export const getEmpresa = async (nit) => {
  const { data } = await api.get(`/empresas/${nit}`)
  return data
}

export const updateEmpresa = async (nit, datos) => {
  const { data } = await api.put(`/empresas/${nit}`, datos)
  return data
}

export const subirHojaVida = async (numDoc, archivo) => {
  const formData = new FormData()
  formData.append('archivo', archivo)
  const { data } = await api.post(`/aspirantes/${numDoc}/hoja-vida`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

export const obtenerHojaVida = async (numDoc) => {
  const { data } = await api.get(`/aspirantes/${numDoc}/hoja-vida`)
  return data
}

export const eliminarHojaVida = async (numDoc) => {
  const { data } = await api.delete(`/aspirantes/${numDoc}/hoja-vida`)
  return data
}