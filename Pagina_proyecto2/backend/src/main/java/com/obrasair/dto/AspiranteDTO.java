package com.obrasair.dto;

public record AspiranteDTO(
        Long numDoc,
        Long idRol,
        String usuario,
        String tipoDoc,
        String primerNombre,
        String segundoNombre,
        String primerApellido,
        String segundoApellido,
        Long celular,
        String dirAsp,
        String correoAsp
) {
}