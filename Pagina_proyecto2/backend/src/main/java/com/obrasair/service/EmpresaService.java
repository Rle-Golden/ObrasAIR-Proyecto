package com.obrasair.service;

import com.obrasair.dto.EmpresaDTO;
import com.obrasair.entity.Empresa;
import com.obrasair.entity.RepresentanteEmpresa;
import com.obrasair.entity.Usuario;
import com.obrasair.repository.EmpresaRepository;
import com.obrasair.repository.RepresentanteEmpresaRepository;
import com.obrasair.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class EmpresaService {

    private final EmpresaRepository empresaRepository;
    private final RepresentanteEmpresaRepository representanteRepository;
    private final UsuarioRepository usuarioRepository;

    public EmpresaDTO obtenerPerfil(Long nitEmpresa) {
        return toDTO(buscar(nitEmpresa));
    }

    @Transactional
    public EmpresaDTO actualizarPerfil(Long nitEmpresa, EmpresaDTO dto) {
        Empresa empresa = buscar(nitEmpresa);
        if (dto.razonSocial() != null) {
            empresa.setRazonSocial(dto.razonSocial());
        }
        if (dto.telefonoEmpresa() != null) {
            empresa.setTelefonoEmpresa(dto.telefonoEmpresa());
        }
        if (dto.direccionEmpresa() != null) {
            empresa.setDireccionEmpresa(dto.direccionEmpresa());
        }
        if (dto.correoEmpresa() != null && !dto.correoEmpresa().isBlank()) {
            if (!dto.correoEmpresa().equals(empresa.getEmailEmpresa())
                    && empresaRepository.existsByEmailEmpresa(dto.correoEmpresa())) {
                throw new RuntimeException("El correo ya esta registrado");
            }
            empresa.setEmailEmpresa(dto.correoEmpresa());
        }
        return toDTO(empresaRepository.save(empresa));
    }

    private Empresa buscar(Long nitEmpresa) {
        return empresaRepository.findByNitEmpresa(nitEmpresa)
                .orElseThrow(() -> new RuntimeException("Empresa no encontrada con NIT: " + nitEmpresa));
    }

    private EmpresaDTO toDTO(Empresa empresa) {
        String usuario = null;
        Long idRol = null;
        RepresentanteEmpresa rep = representanteRepository
                .findFirstByRepresentanteNitEmpresa(empresa.getNitEmpresa()).orElse(null);
        if (rep != null) {
            Usuario representante = usuarioRepository.findByNumeroDocumento(rep.getIdRepresentanteEmpresa()).orElse(null);
            if (representante != null) {
                usuario = representante.getEmailUsuario();
                if (representante.getRol() != null) {
                    idRol = representante.getRol().getIdRol().longValue();
                }
            }
        }
        return new EmpresaDTO(
                empresa.getNitEmpresa(),
                idRol,
                usuario,
                empresa.getRazonSocial(),
                null,
                empresa.getTelefonoEmpresa(),
                empresa.getDireccionEmpresa(),
                empresa.getEmailEmpresa(),
                null
        );
    }
}