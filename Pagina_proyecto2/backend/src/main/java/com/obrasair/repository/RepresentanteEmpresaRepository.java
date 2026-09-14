package com.obrasair.repository;

import com.obrasair.entity.RepresentanteEmpresa;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RepresentanteEmpresaRepository extends JpaRepository<RepresentanteEmpresa, Long> {

    Optional<RepresentanteEmpresa> findFirstByIdRepresentanteEmpresa(Long idRepresentanteEmpresa);

    Optional<RepresentanteEmpresa> findFirstByRepresentanteNitEmpresa(Long nitEmpresa);

    List<RepresentanteEmpresa> findByRepresentanteNitEmpresa(Long nitEmpresa);

    boolean existsByIdRepresentanteEmpresa(Long idRepresentanteEmpresa);
}