package com.obrasair.dto;

import jakarta.validation.constraints.NotBlank;

public record ActualizarUsuarioRolRequest(
        @NotBlank(message = "El usuario es obligatorio") String usuario,
        String contrasena,
        boolean estadoRol
) {
}