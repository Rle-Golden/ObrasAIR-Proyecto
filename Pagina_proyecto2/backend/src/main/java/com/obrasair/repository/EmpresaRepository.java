package com.obrasair.repository;

import com.obrasair.entity.Empresa;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface EmpresaRepository extends JpaRepository<Empresa, Long> {

    boolean existsByNitEmpresa(Long nitEmpresa);

    boolean existsByEmailEmpresa(String emailEmpresa);

    Optional<Empresa> findByNitEmpresa(Long nitEmpresa);
}