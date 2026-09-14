package com.obrasair.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RestablecerContrasenaRequest(
        @NotBlank(message = "El correo es obligatorio")
        @Email(message = "Ingresa un correo valido")
        String usuario,

        @NotBlank(message = "El codigo es obligatorio")
        @Size(min = 6, max = 6, message = "El codigo debe tener 6 digitos")
        @Pattern(regexp = "\\d{6}", message = "El codigo solo puede tener numeros")
        String codigo,

        @NotBlank(message = "La nueva contrasena es obligatoria")
        @Size(min = 6, message = "La contrasena debe tener al menos 6 caracteres")
        String nuevaContrasena
) {
}