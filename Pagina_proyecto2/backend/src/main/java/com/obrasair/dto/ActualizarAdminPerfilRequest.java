package com.obrasair.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record ActualizarAdminPerfilRequest(
        @NotBlank(message = "El primer nombre es obligatorio") String primerNombre,
        String segundoNombre,
        @NotBlank(message = "El primer apellido es obligatorio") String primerApellido,
        String segundoApellido,
        Long celular,
        String direccion,
        @NotBlank(message = "El correo es obligatorio") @Email(message = "Ingresa un correo valido") String correo
) {
}