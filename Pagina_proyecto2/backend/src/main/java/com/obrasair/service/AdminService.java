package com.obrasair.service;

import com.obrasair.dto.AdminPerfilDTO;
import com.obrasair.dto.ActualizarAdminPerfilRequest;
import com.obrasair.dto.ActualizarUsuarioRolRequest;
import com.obrasair.dto.AspiranteAdminDTO;
import com.obrasair.dto.EmpresaAdminDTO;
import com.obrasair.dto.OfertaDTO;
import com.obrasair.dto.PostulacionDTO;
import com.obrasair.dto.RegistroAspiranteRequest;
import com.obrasair.dto.RegistroEmpresaRequest;
import com.obrasair.dto.UsuarioDTO;
import com.obrasair.entity.Empresa;
import com.obrasair.entity.OfertaLaboral;
import com.obrasair.entity.RepresentanteEmpresa;
import com.obrasair.entity.Usuario;
import com.obrasair.repository.EmpresaRepository;
import com.obrasair.repository.HojaVidaRepository;
import com.obrasair.repository.OfertaLaboralRepository;
import com.obrasair.repository.PostulacionRepository;
import com.obrasair.repository.RepresentanteEmpresaRepository;
import com.obrasair.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UsuarioRepository usuarioRepository;
    private final EmpresaRepository empresaRepository;
    private final RepresentanteEmpresaRepository representanteRepository;
    private final OfertaLaboralRepository ofertaRepository;
    private final PostulacionRepository postulacionRepository;
    private final HojaVidaRepository hojaVidaRepository;
    private final PostulacionService postulacionService;
    private final AuthService authService;
    private final PasswordEncoder passwordEncoder;

    public List<UsuarioDTO> listarUsuarios() {
        return usuarioRepository.findAllByOrderByEmailUsuarioAsc()
                .stream().map(this::toUsuarioDTO).collect(Collectors.toList());
    }

    @Transactional
    public void crearAspirante(RegistroAspiranteRequest request) {
        authService.registrarAspirante(request);
    }

    @Transactional
    public void crearEmpresa(RegistroEmpresaRequest request) {
        authService.registrarEmpresa(request);
    }

    @Transactional
    public void actualizarRol(Long numeroDocumento, ActualizarUsuarioRolRequest request) {
        Usuario usuario = usuarioRepository.findByNumeroDocumento(numeroDocumento)
                .orElseThrow(() -> new RuntimeException("Cuenta no encontrada con documento: " + numeroDocumento));

        if ("admin".equals(AuthService.slugRol(tipoRol(usuario))) && !request.estadoRol()) {
            throw new RuntimeException("No se puede desactivar una cuenta de administrador");
        }

        if (!request.usuario().equals(usuario.getEmailUsuario())
                && usuarioRepository.existsByEmailUsuario(request.usuario())) {
            throw new RuntimeException("El correo ya esta registrado");
        }

        usuario.setEmailUsuario(request.usuario());
        usuario.setEstadoUsuario(request.estadoRol());
        if (request.contrasena() != null && !request.contrasena().isBlank()) {
            usuario.setPasswordUsuario(passwordEncoder.encode(request.contrasena()));
        }
        usuarioRepository.save(usuario);
    }

    @Transactional
    public void eliminarUsuario(Long numeroDocumento) {
        Usuario usuario = usuarioRepository.findByNumeroDocumento(numeroDocumento)
                .orElseThrow(() -> new RuntimeException("Cuenta no encontrada con documento: " + numeroDocumento));

        if ("admin".equals(AuthService.slugRol(tipoRol(usuario)))) {
            throw new RuntimeException("No se puede eliminar una cuenta de administrador");
        }

        if ("empresa".equals(AuthService.slugRol(tipoRol(usuario)))) {
            RepresentanteEmpresa rep = representanteRepository
                    .findFirstByIdRepresentanteEmpresa(numeroDocumento).orElse(null);
            if (rep != null) {
                Long nit = rep.getRepresentanteNitEmpresa();
                List<OfertaLaboral> ofertas = ofertaRepository
                        .findByEmpresaNitEmpresaOrderByFechaOfertaCreacionDesc(nit);
                for (OfertaLaboral oferta : ofertas) {
                    postulacionRepository.deleteByOfertaIdOferta(oferta.getIdOferta());
                }
                ofertaRepository.deleteAll(ofertas);
                representanteRepository.deleteAll(representanteRepository.findByRepresentanteNitEmpresa(nit));
                empresaRepository.deleteById(nit);
            }
        } else {
            postulacionRepository.deleteByUsuarioNumeroDocumento(numeroDocumento);
        }

        hojaVidaRepository.deleteByNumeroDocumento(numeroDocumento);
        usuarioRepository.delete(usuario);
    }

    @Transactional
    public void cambiarEstado(Long numeroDocumento, boolean estadoRol) {
        Usuario usuario = usuarioRepository.findByNumeroDocumento(numeroDocumento)
                .orElseThrow(() -> new RuntimeException("Cuenta no encontrada con documento: " + numeroDocumento));

        if ("admin".equals(AuthService.slugRol(tipoRol(usuario)))) {
            throw new RuntimeException("No se puede desactivar una cuenta de administrador");
        }
        usuario.setEstadoUsuario(estadoRol);
        usuarioRepository.save(usuario);
    }

    public AdminPerfilDTO obtenerPerfil(String emailUsuario) {
        return toAdminPerfilDTO(buscarPorEmail(emailUsuario));
    }

    @Transactional
    public AdminPerfilDTO actualizarPerfil(String emailUsuario, ActualizarAdminPerfilRequest request) {
        Usuario usuario = buscarPorEmail(emailUsuario);

        if (!request.correo().equals(usuario.getEmailUsuario())
                && usuarioRepository.existsByEmailUsuario(request.correo())) {
            throw new RuntimeException("El correo ya esta registrado");
        }

        usuario.setPrimerNombre(request.primerNombre());
        usuario.setSegundoNombre(request.segundoNombre());
        usuario.setPrimerApellido(request.primerApellido());
        usuario.setSegundoApellido(request.segundoApellido());
        usuario.setTelefonoUsuario(request.celular() != null ? request.celular() : 0L);
        usuario.setDireccionUsuario(request.direccion() != null ? request.direccion() : "No registrada");
        usuario.setEmailUsuario(request.correo());

        return toAdminPerfilDTO(usuarioRepository.save(usuario));
    }

    private Usuario buscarPorEmail(String emailUsuario) {
        return usuarioRepository.findByEmailUsuario(emailUsuario)
                .orElseThrow(() -> new RuntimeException("Cuenta no encontrada"));
    }

    private AdminPerfilDTO toAdminPerfilDTO(Usuario usuario) {
        String nombreCompleto = (usuario.getPrimerNombre() == null ? "" : usuario.getPrimerNombre()) + " "
                + (usuario.getSegundoNombre() != null ? usuario.getSegundoNombre() + " " : "")
                + (usuario.getPrimerApellido() == null ? "" : usuario.getPrimerApellido()) + " "
                + (usuario.getSegundoApellido() != null ? usuario.getSegundoApellido() : "");

        return new AdminPerfilDTO(
                usuario.getNumeroDocumento(),
                usuario.getEmailUsuario(),
                usuario.getEstadoUsuario(),
                usuario.getTipoDocumento(),
                usuario.getNumeroDocumento(),
                nombreCompleto.trim(),
                usuario.getTelefonoUsuario(),
                usuario.getEmailUsuario(),
                usuario.getDireccionUsuario()
        );
    }

    public List<AspiranteAdminDTO> listarAspirantes() {
        return usuarioRepository.findByRolTipoRol("Aspirante")
                .stream().map(this::toAspiranteDTO).collect(Collectors.toList());
    }

    public List<EmpresaAdminDTO> listarEmpresas() {
        return empresaRepository.findAll().stream().map(this::toEmpresaDTO).collect(Collectors.toList());
    }

    @Transactional
    public void cambiarEstadoEmpresa(Long nitEmpresa, boolean estadoRol) {
        Empresa empresa = empresaRepository.findByNitEmpresa(nitEmpresa)
                .orElseThrow(() -> new RuntimeException("Empresa no encontrada con NIT: " + nitEmpresa));
        empresa.setEstadoEmpresa(estadoRol);
        empresaRepository.save(empresa);

        representanteRepository.findByRepresentanteNitEmpresa(nitEmpresa).forEach(rep ->
                usuarioRepository.findByNumeroDocumento(rep.getIdRepresentanteEmpresa()).ifPresent(u -> {
                    u.setEstadoUsuario(estadoRol);
                    usuarioRepository.save(u);
                }));
    }

    public List<OfertaDTO> listarOfertas() {
        return ofertaRepository.findAllByOrderByFechaOfertaCreacionDesc()
                .stream().map(OfertaDTO::fromEntity).collect(Collectors.toList());
    }

    @Transactional
    public void eliminarOferta(Integer idOferta) {
        ofertaRepository.findById(idOferta)
                .orElseThrow(() -> new RuntimeException("Oferta no encontrada con id: " + idOferta));
        postulacionRepository.deleteByOfertaIdOferta(idOferta);
        ofertaRepository.deleteById(idOferta);
    }

    public List<PostulacionDTO> listarPostulaciones() {
        return postulacionService.listarTodas();
    }

    public void eliminarPostulacion(Integer idPostulacion) {
        postulacionService.eliminar(idPostulacion);
    }

    private UsuarioDTO toUsuarioDTO(Usuario usuario) {
        String tipoRol = AuthService.slugRol(tipoRol(usuario));
        Long nitEmpresa = null;
        if ("empresa".equals(tipoRol)) {
            nitEmpresa = representanteRepository
                    .findFirstByIdRepresentanteEmpresa(usuario.getNumeroDocumento())
                    .map(RepresentanteEmpresa::getRepresentanteNitEmpresa).orElse(null);
        }
        return new UsuarioDTO(
                usuario.getNumeroDocumento(),
                usuario.getEmailUsuario(),
                tipoRol,
                usuario.getEstadoUsuario(),
                usuario.getNumeroDocumento(),
                nitEmpresa
        );
    }

    private AspiranteAdminDTO toAspiranteDTO(Usuario usuario) {
        String nombreCompleto = nombreCompleto(usuario);
        return new AspiranteAdminDTO(
                usuario.getNumeroDocumento(),
                usuario.getNumeroDocumento(),
                nombreCompleto,
                usuario.getTipoDocumento(),
                usuario.getEmailUsuario(),
                usuario.getTelefonoUsuario(),
                usuario.getDireccionUsuario(),
                usuario.getEstadoUsuario()
        );
    }

    private EmpresaAdminDTO toEmpresaDTO(Empresa empresa) {
        Long idRol = null;
        RepresentanteEmpresa rep = representanteRepository
                .findFirstByRepresentanteNitEmpresa(empresa.getNitEmpresa()).orElse(null);
        if (rep != null) {
            idRol = rep.getIdRepresentanteEmpresa();
        }
        return new EmpresaAdminDTO(
                empresa.getNitEmpresa(),
                idRol,
                empresa.getRazonSocial(),
                null,
                empresa.getEmailEmpresa(),
                empresa.getEstadoEmpresa()
        );
    }

    private String nombreCompleto(Usuario usuario) {
        return (usuario.getPrimerNombre() == null ? "" : usuario.getPrimerNombre()) + " "
                + (usuario.getSegundoNombre() != null ? usuario.getSegundoNombre() + " " : "")
                + (usuario.getPrimerApellido() == null ? "" : usuario.getPrimerApellido()) + " "
                + (usuario.getSegundoApellido() != null ? usuario.getSegundoApellido() : "").trim();
    }

    private String tipoRol(Usuario usuario) {
        return usuario.getRol() != null ? usuario.getRol().getTipoRol() : null;
    }
}