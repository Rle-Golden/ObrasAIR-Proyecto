package com.obrasair.service;

import com.obrasair.dto.OfertaDTO;
import com.obrasair.entity.Empresa;
import com.obrasair.entity.OfertaLaboral;
import com.obrasair.repository.EmpresaRepository;
import com.obrasair.repository.OfertaLaboralRepository;
import com.obrasair.util.Mapeos;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OfertaService {

    private static final int MAX_HORAS_SEMANALES = 42;
    private static final BigDecimal SALARIO_MINIMO = BigDecimal.valueOf(500000);

    private final OfertaLaboralRepository ofertaLaboralRepository;
    private final EmpresaRepository empresaRepository;

    public List<OfertaDTO> listar() {
        return ofertaLaboralRepository.findAllByOrderByFechaOfertaCreacionDesc()
                .stream().map(OfertaDTO::fromEntity).collect(Collectors.toList());
    }

    public OfertaDTO obtener(Integer idOferta) {
        return OfertaDTO.fromEntity(buscar(idOferta));
    }

    public List<OfertaDTO> listarPorEmpresa(Long nitEmpresa) {
        return ofertaLaboralRepository.findByEmpresaNitEmpresaOrderByFechaOfertaCreacionDesc(nitEmpresa)
                .stream().map(OfertaDTO::fromEntity).collect(Collectors.toList());
    }

    @Transactional
    public OfertaDTO crear(OfertaDTO dto) {
        validarReglas(dto);
        Empresa empresa = empresaRepository.findByNitEmpresa(dto.nitEmpresa())
                .orElseThrow(() -> new RuntimeException("Empresa no encontrada con NIT: " + dto.nitEmpresa()));

        OfertaLaboral oferta = new OfertaLaboral();
        oferta.setEmpresa(empresa);
        oferta.setTipoContrato(Mapeos.tipoContratoToString(dto.tipoContrato()));
        oferta.setNombreOferta(dto.nombreOferta());
        oferta.setCiudadOferta(dto.ciudadOferta());
        oferta.setDireccionOferta(dto.dirOferta());
        oferta.setTiempoHoras(dto.intHoraria());
        oferta.setJornadaLaboral(Mapeos.jornadaLaboral(dto.intHoraria()));
        oferta.setDescripcionOferta(dto.descripOferta());
        oferta.setRequisitosOferta("No especificados");
        oferta.setSalarioOferta(dto.salarioOferta() != null ? dto.salarioOferta().longValue() : 0L);
        oferta.setFechaOfertaCreacion(LocalDateTime.now());
        oferta.setFechaOfertaCierre(LocalDateTime.now().plusDays(30));
        oferta.setEstadoOferta(true);

        return OfertaDTO.fromEntity(ofertaLaboralRepository.save(oferta));
    }

    @Transactional
    public OfertaDTO actualizar(Integer idOferta, OfertaDTO dto) {
        OfertaLaboral oferta = buscar(idOferta);
        if (dto.tipoContrato() != null) {
            validarTipoContrato(dto.tipoContrato());
            oferta.setTipoContrato(Mapeos.tipoContratoToString(dto.tipoContrato()));
        }
        if (dto.nombreOferta() != null) {
            oferta.setNombreOferta(dto.nombreOferta());
        }
        if (dto.ciudadOferta() != null) {
            oferta.setCiudadOferta(dto.ciudadOferta());
        }
        if (dto.dirOferta() != null) {
            oferta.setDireccionOferta(dto.dirOferta());
        }
        if (dto.intHoraria() != null) {
            validarIntHoraria(dto.intHoraria());
            oferta.setTiempoHoras(dto.intHoraria());
            oferta.setJornadaLaboral(Mapeos.jornadaLaboral(dto.intHoraria()));
        }
        if (dto.descripOferta() != null) {
            oferta.setDescripcionOferta(dto.descripOferta());
        }
        if (dto.salarioOferta() != null) {
            validarSalario(dto.salarioOferta());
            oferta.setSalarioOferta(dto.salarioOferta().longValue());
        }
        return OfertaDTO.fromEntity(ofertaLaboralRepository.save(oferta));
    }

    @Transactional
    public void eliminar(Integer idOferta) {
        buscar(idOferta);
        ofertaLaboralRepository.deleteById(idOferta);
    }

    private void validarReglas(OfertaDTO dto) {
        validarTipoContrato(dto.tipoContrato());
        validarIntHoraria(dto.intHoraria());
        validarSalario(dto.salarioOferta());
        if (dto.ciudadOferta() == null || dto.ciudadOferta().isBlank()) {
            throw new RuntimeException("La ciudad de la oferta es obligatoria");
        }
    }

    private void validarTipoContrato(Integer tipoContrato) {
        if (tipoContrato == null || tipoContrato < 1 || tipoContrato > 5) {
            throw new RuntimeException("El tipo de contrato debe ser un valor entre 1 y 5");
        }
    }

    private void validarIntHoraria(Integer intHoraria) {
        if (intHoraria == null || intHoraria > MAX_HORAS_SEMANALES) {
            throw new RuntimeException(
                    "Segun la ley colombiana, la jornada semanal maxima es de " + MAX_HORAS_SEMANALES + " horas");
        }
    }

    private void validarSalario(BigDecimal salario) {
        if (salario == null || salario.compareTo(SALARIO_MINIMO) < 0) {
            throw new RuntimeException("El salario minimo debe ser de al menos 500.000");
        }
    }

    private OfertaLaboral buscar(Integer idOferta) {
        return ofertaLaboralRepository.findById(idOferta)
                .orElseThrow(() -> new RuntimeException("Oferta no encontrada con id: " + idOferta));
    }
}