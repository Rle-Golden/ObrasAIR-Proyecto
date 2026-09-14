package com.obrasair.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "rol")
@Getter
@Setter
public class Rol {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_rol")
    private Integer idRol;

    @Column(name = "tipo_rol", nullable = false, length = 50)
    private String tipoRol;

    @Column(name = "estado_rol", nullable = false)
    private Boolean estadoRol = true;
}