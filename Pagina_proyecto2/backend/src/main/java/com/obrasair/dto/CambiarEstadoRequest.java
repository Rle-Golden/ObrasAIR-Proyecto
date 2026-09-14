package com.obrasair.dto;

import jakarta.validation.constraints.NotBlank;

public record CambiarEstadoRequest(
        @NotBlank(message = "El estado es obligatorio") String estadoPostulacion
) {
}