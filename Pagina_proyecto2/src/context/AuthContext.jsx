import { createContext, useContext, useEffect, useState } from 'react'
import * as authService from '../services/authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const guardado = localStorage.getItem('user')
    return guardado ? JSON.parse(guardado) : null
  })

  useEffect(() => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user))
    } else {
      localStorage.removeItem('user')
    }
  }, [user])

  const login = async (usuario, contrasena) => {
    const respuesta = await authService.login(usuario, contrasena)
    localStorage.setItem('token', respuesta.token)
    setUser(respuesta)
    return respuesta
  }

  const logout = () => {
    localStorage.removeItem('token')
    setUser(null)
  }

  const isAuthenticated = Boolean(user?.token)
  const isAspirante = user?.tipoRol === 'aspirante'
  const isEmpresa = user?.tipoRol === 'empresa'
  const isAdmin = user?.tipoRol === 'admin'

  return (
    <AuthContext.Provider
      value={{ user, login, logout, isAuthenticated, isAspirante, isEmpresa, isAdmin }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider')
  }
  return context
}