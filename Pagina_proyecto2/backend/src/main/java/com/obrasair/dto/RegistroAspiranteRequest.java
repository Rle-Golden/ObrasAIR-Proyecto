package com.obrasair.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record RegistroAspiranteRequest(
        @NotBlank(message = "El usuario es obligatorio") String usuario,
        @NotBlank(message = "La contrasena es obligatoria") String contrasena,
        @NotBlank(message = "El correo es obligatorio") @Email(message = "Ingresa un correo valido") String correoAsp,
        @NotBlank(message = "El tipo de documento es obligatorio") String tipoDoc,
        @NotNull(message = "El numero de documento es obligatorio") Long numDoc,
        @NotBlank(message = "El primer nombre es obligatorio") String primerNombre,
        String segundoNombre,
        @NotBlank(message = "El primer apellido es obligatorio") String primerApellido,
        String segundoApellido,
        @NotNull(message = "El celular es obligatorio") Long celular,
        @NotBlank(message = "La direccion es obligatoria") String dirAsp
) {
}