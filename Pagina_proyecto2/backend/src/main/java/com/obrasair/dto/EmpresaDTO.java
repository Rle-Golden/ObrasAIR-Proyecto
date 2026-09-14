package com.obrasair.dto;

public record EmpresaDTO(
        Long nitEmpresa,
        Long idRol,
        String usuario,
        String razonSocial,
        String sectorEmpresa,
        Long telefonoEmpresa,
        String direccionEmpresa,
        String correoEmpresa,
        String ciudadEmpresa
) {
}