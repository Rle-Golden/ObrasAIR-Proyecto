import api from './api'

export const listarOfertas = async () => {
  const { data } = await api.get('/ofertas')
  return data
}

export const obtenerOferta = async (idOferta) => {
  const { data } = await api.get(`/ofertas/${idOferta}`)
  return data
}

export const listarOfertasEmpresa = async (nit) => {
  const { data } = await api.get(`/empresas/${nit}/ofertas`)
  return data
}

export const crearOferta = async (oferta) => {
  const { data } = await api.post('/ofertas', oferta)
  return data
}

export const actualizarOferta = async (idOferta, oferta) => {
  const { data } = await api.put(`/ofertas/${idOferta}`, oferta)
  return data
}

export const eliminarOferta = async (idOferta) => {
  const { data } = await api.delete(`/ofertas/${idOferta}`)
  return data
}