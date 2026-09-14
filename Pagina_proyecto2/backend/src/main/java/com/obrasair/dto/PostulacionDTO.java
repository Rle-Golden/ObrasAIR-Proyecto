package com.obrasair.dto;

import com.obrasair.entity.OfertaLaboral;
import com.obrasair.entity.Postulacion;
import com.obrasair.entity.Usuario;
import com.obrasair.util.Mapeos;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record PostulacionDTO(
        Integer idPostulacion,
        Integer idOferta,
        String nombreOferta,
        String nombreEmpresa,
        String ciudad,
        Integer tipoContrato,
        String dirOferta,
        Integer intHoraria,
        String descripOferta,
        BigDecimal salarioOferta,
        Long numDoc,
        String nombreAspirante,
        String estadoPostulacion,
        LocalDateTime fechaPostulacion
) {

    public static PostulacionDTO fromEntity(Postulacion postulacion) {
        Usuario usuario = postulacion.getUsuario();
        OfertaLaboral oferta = postulacion.getOferta();
        var empresa = oferta != null ? oferta.getEmpresa() : null;

        String nombreAspirante = usuario != null
                ? (usuario.getPrimerNombre() == null ? "" : usuario.getPrimerNombre()) + " "
                + (usuario.getPrimerApellido() == null ? "" : usuario.getPrimerApellido())
                : "";

        return new PostulacionDTO(
                postulacion.getIdPostulacion(),
                oferta != null ? oferta.getIdOferta() : null,
                oferta != null ? oferta.getNombreOferta() : null,
                empresa != null ? empresa.getRazonSocial() : null,
                oferta != null ? oferta.getCiudadOferta() : null,
                oferta != null ? Mapeos.tipoContratoToInt(oferta.getTipoContrato()) : null,
                oferta != null ? oferta.getDireccionOferta() : null,
                oferta != null ? oferta.getTiempoHoras() : null,
                oferta != null ? oferta.getDescripcionOferta() : null,
                oferta != null && oferta.getSalarioOferta() != null ? BigDecimal.valueOf(oferta.getSalarioOferta()) : null,
                usuario != null ? usuario.getNumeroDocumento() : null,
                nombreAspirante.trim(),
                Mapeos.estadoPostulacionToString(postulacion.getEstadoPostulacion()),
                postulacion.getFechaPostulacion()
        );
    }
}