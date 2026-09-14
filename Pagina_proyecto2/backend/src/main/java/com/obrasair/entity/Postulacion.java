package com.obrasair.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "postulacion")
@Getter
@Setter
public class Postulacion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_postulacion")
    private Integer idPostulacion;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "postulacion_numero_documento", nullable = false)
    private Usuario usuario;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "postulacion_id_oferta", nullable = false)
    private OfertaLaboral oferta;

    @Column(name = "fecha_postulacion", nullable = false, columnDefinition = "timestamp")
    private LocalDateTime fechaPostulacion = LocalDateTime.now();

    @Column(name = "estado_postulacion", nullable = false)
    private Integer estadoPostulacion;
}