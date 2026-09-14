package com.obrasair.service;

import com.obrasair.dto.LoginRequest;
import com.obrasair.dto.LoginResponse;
import com.obrasair.dto.RegistroAspiranteRequest;
import com.obrasair.dto.RegistroEmpresaRequest;
import com.obrasair.entity.Empresa;
import com.obrasair.entity.RepresentanteEmpresa;
import com.obrasair.entity.Rol;
import com.obrasair.entity.Usuario;
import com.obrasair.repository.EmpresaRepository;
import com.obrasair.repository.RepresentanteEmpresaRepository;
import com.obrasair.repository.RolRepository;
import com.obrasair.repository.UsuarioRepository;
import com.obrasair.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private static final String ROL_ADMIN = "Administrador";
    private static final String ROL_ASPIRANTE = "Aspirante";
    private static final String ROL_EMPRESA = "Representante De Empresa";

    private final RolRepository rolRepository;
    private final UsuarioRepository usuarioRepository;
    private final EmpresaRepository empresaRepository;
    private final RepresentanteEmpresaRepository representanteRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    @Transactional
    public void registrarAspirante(RegistroAspiranteRequest request) {
        String email = resolverEmail(request.usuario(), request.correoAsp());
        validarEmailDisponible(email);
        if (usuarioRepository.existsByNumeroDocumento(request.numDoc())) {
            throw new RuntimeException("El numero de documento ya esta registrado");
        }

        Usuario usuario = new Usuario();
        usuario.setIdUsuario(request.numDoc());
        usuario.setNumeroDocumento(request.numDoc());
        usuario.setRol(rolPorTipo(ROL_ASPIRANTE));
        usuario.setTipoDocumento(request.tipoDoc());
        usuario.setPrimerNombre(request.primerNombre());
        usuario.setSegundoNombre(request.segundoNombre());
        usuario.setPrimerApellido(request.primerApellido());
        usuario.setSegundoApellido(request.segundoApellido());
        usuario.setEmailUsuario(email);
        usuario.setTelefonoUsuario(request.celular());
        usuario.setDireccionUsuario(request.dirAsp());
        usuario.setPasswordUsuario(passwordEncoder.encode(request.contrasena()));
        usuario.setEstadoUsuario(true);
        usuarioRepository.save(usuario);
    }

    @Transactional
    public void registrarEmpresa(RegistroEmpresaRequest request) {
        validarEmailDisponible(request.usuario());
        if (empresaRepository.existsByNitEmpresa(request.nitEmpresa())) {
            throw new RuntimeException("El NIT ya esta registrado");
        }

        Long documentoRepresentante = request.repNumDoc() != null ? request.repNumDoc() : request.nitEmpresa();
        if (usuarioRepository.existsByNumeroDocumento(documentoRepresentante)) {
            throw new RuntimeException("El documento del representante ya esta registrado");
        }

        Usuario representante = new Usuario();
        representante.setIdUsuario(documentoRepresentante);
        representante.setNumeroDocumento(documentoRepresentante);
        representante.setRol(rolPorTipo(ROL_EMPRESA));
        representante.setTipoDocumento(request.repTipoDoc() != null ? request.repTipoDoc() : "(CC) Cedula de Ciudadania");
        representante.setPrimerNombre(request.repPrimerNombre());
        representante.setSegundoNombre(request.repSegundoNombre());
        representante.setPrimerApellido(request.repPrimerApellido());
        representante.setSegundoApellido(request.repSegundoApellido());
        representante.setEmailUsuario(request.usuario());
        representante.setTelefonoUsuario(request.repTelefono() != null ? request.repTelefono() : request.telefonoEmpresa());
        representante.setDireccionUsuario(resolverDireccion(request.repDireccion(), request.direccionEmpresa()));
        representante.setPasswordUsuario(passwordEncoder.encode(request.contrasena()));
        representante.setEstadoUsuario(true);

        Empresa empresa = new Empresa();
        empresa.setIdEmpresa(request.nitEmpresa());
        empresa.setNitEmpresa(request.nitEmpresa());
        empresa.setNombreComercial(recortar(request.razonSocial(), 50));
        empresa.setRazonSocial(request.razonSocial());
        empresa.setTelefonoEmpresa(request.telefonoEmpresa());
        empresa.setEmailEmpresa(request.correoEmpresa());
        empresa.setDireccionEmpresa(resolverDireccion(request.direccionEmpresa(), null));
        empresa.setEstadoEmpresa(true);

        RepresentanteEmpresa representanteEmpresa = new RepresentanteEmpresa();
        representanteEmpresa.setIdRepresentanteEmpresa(documentoRepresentante);
        representanteEmpresa.setRepresentanteNitEmpresa(request.nitEmpresa());
        representanteEmpresa.setCargoRepresentante("Representante Legal");
        representanteEmpresa.setEstadoRepresentanteEmpresa(true);
        representanteEmpresa.setEstadoRepresentante(true);

        usuarioRepository.save(representante);
        empresaRepository.save(empresa);
        representanteRepository.save(representanteEmpresa);
    }

    public LoginResponse login(LoginRequest request) {
        Usuario usuario = usuarioRepository.findByEmailUsuario(request.usuario())
                .orElseThrow(() -> new BadCredentialsException("Usuario o contrasena incorrectos"));

        if (!passwordEncoder.matches(request.contrasena(), usuario.getPasswordUsuario())) {
            throw new BadCredentialsException("Usuario o contrasena incorrectos");
        }

        if (!Boolean.TRUE.equals(usuario.getEstadoUsuario())) {
            throw new BadCredentialsException("Tu cuenta esta desactivada, contacta al administrador");
        }

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.usuario(), request.contrasena()));

        String tipoRol = slugRol(usuario.getRol() != null ? usuario.getRol().getTipoRol() : null);
        String token = jwtService.generateToken(usuario.getEmailUsuario(), tipoRol);

        Long numDoc = null;
        Long nitEmpresa = null;
        String nombrePerfil = null;

        if ("aspirante".equals(tipoRol)) {
            numDoc = usuario.getNumeroDocumento();
            nombrePerfil = (usuario.getPrimerNombre() == null ? "" : usuario.getPrimerNombre()) + " "
                    + (usuario.getPrimerApellido() == null ? "" : usuario.getPrimerApellido());
        } else if ("empresa".equals(tipoRol)) {
            RepresentanteEmpresa rep = representanteRepository
                    .findFirstByIdRepresentanteEmpresa(usuario.getNumeroDocumento()).orElse(null);
            if (rep != null) {
                Empresa empresa = empresaRepository.findByNitEmpresa(rep.getRepresentanteNitEmpresa()).orElse(null);
                if (empresa != null) {
                    nitEmpresa = empresa.getNitEmpresa();
                    nombrePerfil = empresa.getRazonSocial();
                }
            }
        } else if ("admin".equals(tipoRol)) {
            nombrePerfil = "Administrador";
        }

        return new LoginResponse(token, tipoRol, usuario.getEmailUsuario(), numDoc, nitEmpresa, nombrePerfil);
    }

    private Rol rolPorTipo(String tipo) {
        return rolRepository.findByTipoRol(tipo)
                .orElseThrow(() -> new RuntimeException("El rol " + tipo + " no esta configurado"));
    }

    private String resolverEmail(String usuario, String correo) {
        return correo != null && !correo.isBlank() ? correo : usuario;
    }

    private String resolverDireccion(String direccion, String reemplazo) {
        if (direccion != null && !direccion.isBlank()) {
            return direccion;
        }
        if (reemplazo != null && !reemplazo.isBlank()) {
            return reemplazo;
        }
        return "No registrada";
    }

    private String recortar(String texto, int maximo) {
        if (texto == null) {
            return "";
        }
        return texto.length() > maximo ? texto.substring(0, maximo) : texto;
    }

    private void validarEmailDisponible(String email) {
        if (usuarioRepository.existsByEmailUsuario(email)) {
            throw new RuntimeException("El correo ya esta registrado");
        }
    }

    static String slugRol(String tipoRol) {
        if (ROL_ADMIN.equals(tipoRol)) {
            return "admin";
        }
        if (ROL_EMPRESA.equals(tipoRol)) {
            return "empresa";
        }
        return "aspirante";
    }
}