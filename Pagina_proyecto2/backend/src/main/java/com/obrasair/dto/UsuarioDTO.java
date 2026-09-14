package com.obrasair.dto;

public record UsuarioDTO(
        Long idRol,
        String usuario,
        String tipoRol,
        boolean estadoRol,
        Long numDoc,
        Long nitEmpresa
) {
}