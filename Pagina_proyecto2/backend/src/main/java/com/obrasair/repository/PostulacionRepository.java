package com.obrasair.repository;

import com.obrasair.entity.Postulacion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PostulacionRepository extends JpaRepository<Postulacion, Integer> {

    boolean existsByUsuarioNumeroDocumentoAndOfertaIdOferta(Long numDoc, Integer idOferta);

    List<Postulacion> findByUsuarioNumeroDocumentoOrderByFechaPostulacionDesc(Long numDoc);

    List<Postulacion> findByOfertaEmpresaNitEmpresaOrderByFechaPostulacionDesc(Long nitEmpresa);

    List<Postulacion> findByOfertaIdOfertaOrderByFechaPostulacionDesc(Integer idOferta);

    List<Postulacion> findAllByOrderByFechaPostulacionDesc();

    void deleteByOfertaIdOferta(Integer idOferta);

    void deleteByUsuarioNumeroDocumento(Long numDoc);
}