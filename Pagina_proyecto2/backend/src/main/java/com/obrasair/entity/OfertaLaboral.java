package com.obrasair.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "oferta_empleo")
@Getter
@Setter
public class OfertaLaboral {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_oferta_empleo")
    private Integer idOferta;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "nit_empresa", nullable = false)
    private Empresa empresa;

    @Column(name = "nombre_oferta", nullable = false, length = 120)
    private String nombreOferta;

    @Column(name = "descripcion_oferta", nullable = false, length = 400)
    private String descripcionOferta;

    @Column(name = "requisitos_oferta", nullable = false, length = 200)
    private String requisitosOferta;

    @Column(name = "jornada_laboral", nullable = false, length = 30)
    private String jornadaLaboral;

    @Column(name = "tiempo_horas")
    private Integer tiempoHoras;

    @Column(name = "tipo_contrato", nullable = false, length = 50)
    private String tipoContrato;

    @Column(name = "fecha_oferta_creacion", nullable = false, columnDefinition = "timestamp")
    private LocalDateTime fechaOfertaCreacion = LocalDateTime.now();

    @Column(name = "fecha_oferta_cierre", nullable = false)
    private LocalDateTime fechaOfertaCierre;

    @Column(name = "salario_oferta", nullable = false)
    private Long salarioOferta;

    @Column(name = "direccion_oferta", nullable = false, length = 125)
    private String direccionOferta;

    @Column(name = "ciudad_oferta", nullable = false, length = 45)
    private String ciudadOferta;

    @Column(name = "estado_oferta", nullable = false)
    private Boolean estadoOferta = true;
}