export const mensajeError = (err) => {
  if (err.response?.data?.mensaje) return err.response.data.mensaje
  if (err.response?.data?.message) return err.response.data.message
  if (typeof err.response?.data === 'string') return err.response.data
  if (err.message) return err.message
  return 'Ocurrio un error inesperado'
}

export const validarNoNegativos = (campos) => {
  const invalido = Object.entries(campos).find(([, valor]) => {
    if (valor === null || valor === undefined || valor === '') return false
    const num = Number(valor)
    return Number.isFinite(num) && num < 0
  })
  return invalido ? invalido[0] : null
}

export const validarContrasena = (contrasena) => {
  if (!contrasena || contrasena.length < 8) {
    return 'La contrasena debe tener al menos 8 caracteres'
  }
  if (contrasena.length > 64) {
    return 'La contrasena no puede superar los 64 caracteres'
  }
  if (!/[A-Z]/.test(contrasena)) {
    return 'Debe contener al menos una letra mayuscula'
  }
  if (!/[a-z]/.test(contrasena)) {
    return 'Debe contener al menos una letra minuscula'
  }
  if (!/\d/.test(contrasena)) {
    return 'Debe contener al menos un numero'
  }
  if (!/[^A-Za-z0-9]/.test(contrasena)) {
    return 'Debe contener al menos un caracter especial (ej: !@#.$%)'
  }
  return null
}

export const fuerzaContrasena = (contrasena) => {
  if (!contrasena) return 0
  let fuerza = 0
  if (contrasena.length >= 8) fuerza += 1
  if (contrasena.length >= 12) fuerza += 1
  if (/[A-Z]/.test(contrasena) && /[a-z]/.test(contrasena)) fuerza += 1
  if (/\d/.test(contrasena)) fuerza += 1
  if (/[^A-Za-z0-9]/.test(contrasena)) fuerza += 1
  return Math.min(fuerza, 5)
}