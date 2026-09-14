package com.obrasair.dto;

public record EmpresaAdminDTO(
        Long nitEmpresa,
        Long idRol,
        String razonSocial,
        String ciudadEmpresa,
        String correoEmpresa,
        boolean estadoRol
) {
}