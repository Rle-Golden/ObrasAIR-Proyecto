package com.obrasair.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "representante_empresa")
@Getter
@Setter
public class RepresentanteEmpresa {

    @Id
    @Column(name = "id_representante_empresa")
    private Long idRepresentanteEmpresa;

    @Column(name = "representante_nit_empresa", nullable = false)
    private Long representanteNitEmpresa;

    @Column(name = "estado_representante_empresa", nullable = false)
    private Boolean estadoRepresentanteEmpresa = true;

    @Column(name = "cargo_representante", nullable = false, length = 50)
    private String cargoRepresentante;

    @Column(name = "estado_representante", nullable = false)
    private Boolean estadoRepresentante = true;
}