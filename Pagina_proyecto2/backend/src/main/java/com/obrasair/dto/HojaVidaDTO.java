package com.obrasair.dto;

import com.obrasair.entity.HojaVida;

import java.time.LocalDateTime;

public record HojaVidaDTO(
        Long numDoc,
        String nombreArchivo,
        String formatoArchivo,
        LocalDateTime fechaSubida
) {

    public static HojaVidaDTO fromEntity(HojaVida hojaVida) {
        return new HojaVidaDTO(
                hojaVida.getNumeroDocumento(),
                hojaVida.getNombreArchivo(),
                hojaVida.getFormatoArchivo(),
                hojaVida.getFechaSubida()
        );
    }
}