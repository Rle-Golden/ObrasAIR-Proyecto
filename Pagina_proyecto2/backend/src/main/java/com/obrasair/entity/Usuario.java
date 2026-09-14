package com.obrasair.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "usuario")
@Getter
@Setter
public class Usuario {

    @Id
    @Column(name = "numero_documento")
    private Long numeroDocumento;

    @Column(name = "id_usuario", nullable = false)
    private Long idUsuario;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "usuario_id_rol", nullable = false)
    private Rol rol;

    @Column(name = "tipo_documento", nullable = false, length = 50)
    private String tipoDocumento;

    @Column(name = "primer_nombre", nullable = false, length = 20)
    private String primerNombre;

    @Column(name = "segundo_nombre", length = 20)
    private String segundoNombre;

    @Column(name = "primer_apellido", nullable = false, length = 20)
    private String primerApellido;

    @Column(name = "segundo_apellido", length = 20)
    private String segundoApellido;

    @Column(name = "email_usuario", nullable = false, length = 120)
    private String emailUsuario;

    @Column(name = "telefono_usuario", nullable = false)
    private Long telefonoUsuario;

    @Column(name = "direccion_usuario", nullable = false, length = 120)
    private String direccionUsuario;

    @Column(name = "password_usuario", nullable = false, length = 100)
    private String passwordUsuario;

    @Column(name = "estado_usuario", nullable = false)
    private Boolean estadoUsuario = true;
}