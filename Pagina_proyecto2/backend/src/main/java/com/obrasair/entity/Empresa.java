package com.obrasair.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "empresa")
@Getter
@Setter
public class Empresa {

    @Id
    @Column(name = "nit_empresa")
    private Long nitEmpresa;

    @Column(name = "id_empresa", nullable = false)
    private Long idEmpresa;

    @Column(name = "nombre_comercial", nullable = false, length = 50)
    private String nombreComercial;

    @Column(name = "razon_social", nullable = false, length = 150)
    private String razonSocial;

    @Column(name = "telefono_empresa", nullable = false)
    private Long telefonoEmpresa;

    @Column(name = "email_empresa", nullable = false, length = 120)
    private String emailEmpresa;

    @Column(name = "direccion_empresa", nullable = false, length = 120)
    private String direccionEmpresa;

    @Column(name = "estado_empresa", nullable = false)
    private Boolean estadoEmpresa = true;
}