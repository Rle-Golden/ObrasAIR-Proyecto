package com.obrasair.dto;

public record AspiranteAdminDTO(
        Long numDoc,
        Long idRol,
        String nombreCompleto,
        String tipoDoc,
        String correoAsp,
        Long celular,
        String direccionAsp,
        boolean estadoRol
) {
}