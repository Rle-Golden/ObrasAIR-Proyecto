package com.obrasair.repository;

import com.obrasair.entity.HojaVida;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface HojaVidaRepository extends JpaRepository<HojaVida, Integer> {

    Optional<HojaVida> findFirstByNumeroDocumentoOrderByIdHojaVidaDesc(Long numeroDocumento);

    List<HojaVida> findByNumeroDocumentoOrderByIdHojaVidaDesc(Long numeroDocumento);

    void deleteByNumeroDocumento(Long numeroDocumento);
}