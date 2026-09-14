package com.obrasair.repository;

import com.obrasair.entity.CodigoRecuperacion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CodigoRecuperacionRepository extends JpaRepository<CodigoRecuperacion, Long> {

    Optional<CodigoRecuperacion> findFirstByIdRolAndUsadoFalseOrderByIdCodigoDesc(Long idRol);
}