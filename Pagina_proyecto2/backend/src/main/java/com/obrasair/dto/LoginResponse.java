package com.obrasair.dto;

public record LoginResponse(
        String token,
        String tipoRol,
        String usuario,
        Long numDoc,
        Long nitEmpresa,
        String nombrePerfil
) {
}