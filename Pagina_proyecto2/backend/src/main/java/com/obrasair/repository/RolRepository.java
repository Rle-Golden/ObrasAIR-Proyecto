package com.obrasair.repository;

import com.obrasair.entity.Rol;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RolRepository extends JpaRepository<Rol, Integer> {

    Optional<Rol> findByTipoRol(String tipoRol);

    boolean existsByTipoRol(String tipoRol);

    List<Rol> findAllByOrderByIdRolAsc();
}