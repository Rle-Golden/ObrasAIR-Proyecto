package com.obrasair.dto;

public record AdminPerfilDTO(
        Long idRol,
        String usuario,
        boolean estadoRol,
        String tipoDoc,
        Long numDoc,
        String nombreCompleto,
        Long celular,
        String correo,
        String direccion
) {
}