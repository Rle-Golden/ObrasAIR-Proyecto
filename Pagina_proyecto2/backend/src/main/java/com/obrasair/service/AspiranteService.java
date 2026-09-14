package com.obrasair.service;

import com.obrasair.dto.AspiranteDTO;
import com.obrasair.entity.Usuario;
import com.obrasair.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AspiranteService {

    private final UsuarioRepository usuarioRepository;

    public AspiranteDTO obtenerPerfil(Long numDoc) {
        return toDTO(buscar(numDoc));
    }

    @Transactional
    public AspiranteDTO actualizarPerfil(Long numDoc, AspiranteDTO dto) {
        Usuario usuario = buscar(numDoc);
        if (dto.tipoDoc() != null) {
            usuario.setTipoDocumento(dto.tipoDoc());
        }
        if (dto.primerNombre() != null) {
            usuario.setPrimerNombre(dto.primerNombre());
        }
        if (dto.segundoNombre() != null) {
            usuario.setSegundoNombre(dto.segundoNombre());
        }
        if (dto.primerApellido() != null) {
            usuario.setPrimerApellido(dto.primerApellido());
        }
        if (dto.segundoApellido() != null) {
            usuario.setSegundoApellido(dto.segundoApellido());
        }
        if (dto.celular() != null) {
            usuario.setTelefonoUsuario(dto.celular());
        }
        if (dto.dirAsp() != null) {
            usuario.setDireccionUsuario(dto.dirAsp());
        }
        if (dto.correoAsp() != null && !dto.correoAsp().isBlank()) {
            if (!dto.correoAsp().equals(usuario.getEmailUsuario())
                    && usuarioRepository.existsByEmailUsuario(dto.correoAsp())) {
                throw new RuntimeException("El correo ya esta registrado");
            }
            usuario.setEmailUsuario(dto.correoAsp());
        }
        return toDTO(usuarioRepository.save(usuario));
    }

    private Usuario buscar(Long numDoc) {
        return usuarioRepository.findByNumeroDocumento(numDoc)
                .orElseThrow(() -> new RuntimeException("Aspirante no encontrado con documento: " + numDoc));
    }

    private AspiranteDTO toDTO(Usuario usuario) {
        return new AspiranteDTO(
                usuario.getNumeroDocumento(),
                usuario.getRol() != null ? usuario.getRol().getIdRol().longValue() : null,
                usuario.getEmailUsuario(),
                usuario.getTipoDocumento(),
                usuario.getPrimerNombre(),
                usuario.getSegundoNombre(),
                usuario.getPrimerApellido(),
                usuario.getSegundoApellido(),
                usuario.getTelefonoUsuario(),
                usuario.getDireccionUsuario(),
                usuario.getEmailUsuario()
        );
    }
}