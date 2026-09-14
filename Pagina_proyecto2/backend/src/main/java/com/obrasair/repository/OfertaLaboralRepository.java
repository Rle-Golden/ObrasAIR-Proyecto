package com.obrasair.repository;

import com.obrasair.entity.OfertaLaboral;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OfertaLaboralRepository extends JpaRepository<OfertaLaboral, Integer> {

    List<OfertaLaboral> findAllByOrderByFechaOfertaCreacionDesc();

    List<OfertaLaboral> findByEmpresaNitEmpresaOrderByFechaOfertaCreacionDesc(Long nitEmpresa);
}