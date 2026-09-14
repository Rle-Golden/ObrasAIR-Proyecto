import { Link } from 'react-router-dom'

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-contenido">
        <div className="footer-marca">
          <span className="logo">ObrasAir</span>
          <p>
            Plataforma de contratacion de personal para empresas del sector de la construccion en
            Colombia.
          </p>
        </div>

        <div className="footer-seccion">
          <h4>Enlaces</h4>
          <Link to="/">Inicio</Link>
          <Link to="/login">Iniciar sesion</Link>
          <Link to="/registro">Registrarse</Link>
        </div>
      </div>

      <div className="footer-copy">
        © {new Date().getFullYear()} ObrasAir. Todos los derechos reservados.
      </div>
    </footer>
  )
}

export default Footer