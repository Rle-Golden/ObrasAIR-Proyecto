package com.obrasair.dto;

import com.obrasair.entity.OfertaLaboral;
import com.obrasair.util.Mapeos;

import java.math.BigDecimal;

public record OfertaDTO(
        Integer idOferta,
        Long nitEmpresa,
        String razonSocial,
        String ciudad,
        Integer tipoContrato,
        String nombreOferta,
        String dirOferta,
        String ciudadOferta,
        Integer intHoraria,
        String descripOferta,
        BigDecimal salarioOferta,
        String fechaOferta
) {

    public static OfertaDTO fromEntity(OfertaLaboral oferta) {
        var empresa = oferta.getEmpresa();
        return new OfertaDTO(
                oferta.getIdOferta(),
                empresa != null ? empresa.getNitEmpresa() : null,
                empresa != null ? empresa.getRazonSocial() : null,
                oferta.getCiudadOferta(),
                Mapeos.tipoContratoToInt(oferta.getTipoContrato()),
                oferta.getNombreOferta(),
                oferta.getDireccionOferta(),
                oferta.getCiudadOferta(),
                oferta.getTiempoHoras(),
                oferta.getDescripcionOferta(),
                oferta.getSalarioOferta() != null ? BigDecimal.valueOf(oferta.getSalarioOferta()) : null,
                oferta.getFechaOfertaCreacion() != null
                        ? oferta.getFechaOfertaCreacion().toLocalDate().toString()
                        : null
        );
    }
}