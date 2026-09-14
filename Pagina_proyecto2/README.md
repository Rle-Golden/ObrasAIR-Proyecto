# ObrasAir - Plataforma de contratacion para empresas de construccion

Proyecto dividido en dos partes:

- `backend/` - API REST en **Spring Boot 3** (Java 17) con MySQL, Spring Security y JWT.
- `src/` - Frontend en **React 19 + Vite**.

## Base de datos

Crea la base de datos `obrasair` (tablas: `Rol`, `Aspirante`, `Empresa`, `Oferta_laboral`,
`Postulacion`, `Hoja_vida`). Si no existe, el backend la crea automaticamente.

Configura el usuario/contrasena de MySQL en `backend/src/main/resources/application.properties`:

```properties
spring.datasource.username=root
spring.datasource.password=root
```

## Ejecutar el backend

```bash
cd backend
.\mvnw.cmd spring-boot:run
```

El servidor queda en `http://localhost:8080`. La primera vez `mvnw` descarga Maven automaticamente.

## Ejecutar el frontend

```bash
npm install
npm run dev
```

El servidor queda en `http://localhost:5173` y reenvia las peticiones `/api` al backend.

## Endpoints principales

| Metodo | Ruta | Descripcion |
|---|---|---|
| POST | `/api/auth/registro/aspirante` | Registrar aspirante |
| POST | `/api/auth/registro/empresa` | Registrar empresa |
| POST | `/api/auth/login` | Iniciar sesion (devuelve JWT) |
| POST | `/api/recuperacion/solicitar` | Enviar codigo de recuperacion al correo |
| POST | `/api/recuperacion/restablecer` | Validar codigo y restablecer contrasena |
| GET | `/api/ofertas` | Listar ofertas (publico) |
| POST | `/api/ofertas` | Publicar oferta (empresa) |
| GET | `/api/ofertas/{id}` | Detalle de oferta (publico) |
| PUT/DELETE | `/api/ofertas/{id}` | Actualizar/eliminar oferta |
| POST | `/api/postulaciones/{idOferta}?numDoc=...` | Postularse a una oferta |
| PUT | `/api/postulaciones/{id}/estado` | Cambiar estado de postulacion |
| GET | `/api/aspirantes/{numDoc}/postulaciones` | Mis postulaciones |
| GET | `/api/empresas/{nit}/postulaciones` | Postulaciones recibidas |
| POST | `/api/aspirantes/{numDoc}/hoja-vida` | Subir hoja de vida (PDF/DOC/DOCX) |
| GET | `/api/aspirantes/{numDoc}/hoja-vida/descargar` | Descargar hoja de vida |
| GET/PUT | `/api/admin/usuarios*` | Administracion de usuarios |

## Roles

- `aspirante`: ve ofertas, se postula, sube su hoja de vida y revisa sus postulaciones.
- `empresa`: publica/edita/elimina ofertas y gestiona postulaciones (Preseleccion, En revision,
  Rechazado, Retirado, Contratado).
- `admin`: activa/desactiva cuentas de aspirantes y empresas.

## Recuperacion de contrasena (correo)

El codigo de verificacion se envia por Gmail. Para que funcione el envio real, rellena estas
propiedades en `backend/src/main/resources/application.properties`:

```properties
spring.mail.username=TU_CORREO@gmail.com
spring.mail.password=TU_CONTRASENA_DE_APLICACION
app.mail.from=ObrasAir <TU_CORREO@gmail.com>
```

La contrasena debe ser una **contrasena de aplicacion** de Gmail (no tu clave normal):
obtenla en https://myaccount.google.com/apppasswords (requiere la verificacion en 2 pasos activada).

> Nota: mientras no configures el SMTP, el flujo de recuperacion sigue funcionando: el codigo
> se imprime en la consola del backend (`=== CODIGO DE RECUPERACION para ... ===`)
> para que puedas probar y entregar el proyecto.

El codigo vence a los `app.codigo.expiration-minutes` minutos (por defecto 10).

## Notas

- El token JWT se guarda en `localStorage` y se envia como `Authorization: Bearer <token>`.
- Las hojas de vida se guardan en `backend/uploads/`.
- El tipo de contrato es un numero (1 = termino indefinido, 2 = termino fijo,
  3 = por obra o labor, 4 = prestacion de servicios).