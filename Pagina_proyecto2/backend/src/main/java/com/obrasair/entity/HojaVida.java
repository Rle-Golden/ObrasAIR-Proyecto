package com.obrasair.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "hoja_vida")
@Getter
@Setter
public class HojaVida {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_hoja_vida")
    private Integer idHojaVida;

    @Column(name = "hoja_vida_numero_documento", nullable = false)
    private Long numeroDocumento;

    @Lob
    @Column(name = "archivo_hoja_vida", nullable = false)
    private byte[] archivoHojaVida;

    @Lob
    @Column(name = "certificado")
    private byte[] certificado;

    @Column(name = "nombre_archivo", length = 255)
    private String nombreArchivo;

    @Column(name = "formato_archivo", length = 10)
    private String formatoArchivo = "pdf";

    @Column(name = "fecha_subida", columnDefinition = "datetime")
    private LocalDateTime fechaSubida = LocalDateTime.now();

    @Column(name = "estado_hoja_vida", nullable = false)
    private Boolean estadoHojaVida = true;
}