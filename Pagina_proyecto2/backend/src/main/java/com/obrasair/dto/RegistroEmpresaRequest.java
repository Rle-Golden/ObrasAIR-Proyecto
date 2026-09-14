package com.obrasair.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record RegistroEmpresaRequest(
        @NotBlank(message = "El usuario es obligatorio") String usuario,
        @NotBlank(message = "La contrasena es obligatoria") String contrasena,
        @NotBlank(message = "El correo es obligatorio") @Email(message = "Ingresa un correo valido") String correoEmpresa,
        String ciudadEmpresa,
        @NotNull(message = "El NIT es obligatorio") Long nitEmpresa,
        @NotBlank(message = "La razon social es obligatoria") String razonSocial,
        String sectorEmpresa,
        @NotNull(message = "El telefono es obligatorio") Long telefonoEmpresa,
        String direccionEmpresa,

        @NotBlank(message = "El tipo de documento del representante es obligatorio") String repTipoDoc,
        @NotNull(message = "El documento del representante es obligatorio") Long repNumDoc,
        @NotBlank(message = "El primer nombre del representante es obligatorio") String repPrimerNombre,
        String repSegundoNombre,
        @NotBlank(message = "El primer apellido del representante es obligatorio") String repPrimerApellido,
        String repSegundoApellido,
        Long repTelefono,
        String repDireccion
) {
}