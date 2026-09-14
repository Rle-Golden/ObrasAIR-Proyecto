package com.obrasair.service;

import com.obrasair.dto.PostulacionDTO;
import com.obrasair.entity.OfertaLaboral;
import com.obrasair.entity.Postulacion;
import com.obrasair.entity.Usuario;
import com.obrasair.repository.OfertaLaboralRepository;
import com.obrasair.repository.PostulacionRepository;
import com.obrasair.repository.UsuarioRepository;
import com.obrasair.util.Mapeos;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PostulacionService {

    private final PostulacionRepository postulacionRepository;
    private final OfertaLaboralRepository ofertaLaboralRepository;
    private final UsuarioRepository usuarioRepository;

    @Transactional
    public PostulacionDTO postular(Integer idOferta, Long numDoc) {
        if (postulacionRepository.existsByUsuarioNumeroDocumentoAndOfertaIdOferta(numDoc, idOferta)) {
            throw new RuntimeException("Ya te postulaste a esta oferta");
        }

        OfertaLaboral oferta = ofertaLaboralRepository.findById(idOferta)
                .orElseThrow(() -> new RuntimeException("Oferta no encontrada con id: " + idOferta));
        Usuario usuario = usuarioRepository.findByNumeroDocumento(numDoc)
                .orElseThrow(() -> new RuntimeException("Aspirante no encontrado con documento: " + numDoc));

        Postulacion postulacion = new Postulacion();
        postulacion.setOferta(oferta);
        postulacion.setUsuario(usuario);
        postulacion.setEstadoPostulacion(Mapeos.estadoPostulacionToInt("En revision"));
        postulacion.setFechaPostulacion(LocalDateTime.now());

        return PostulacionDTO.fromEntity(postulacionRepository.save(postulacion));
    }

    public List<PostulacionDTO> listarPorAspirante(Long numDoc) {
        return postulacionRepository.findByUsuarioNumeroDocumentoOrderByFechaPostulacionDesc(numDoc)
                .stream().map(PostulacionDTO::fromEntity).collect(Collectors.toList());
    }

    public List<PostulacionDTO> listarPorEmpresa(Long nitEmpresa) {
        return postulacionRepository.findByOfertaEmpresaNitEmpresaOrderByFechaPostulacionDesc(nitEmpresa)
                .stream().map(PostulacionDTO::fromEntity).collect(Collectors.toList());
    }

    public List<PostulacionDTO> listarPorOferta(Integer idOferta) {
        return postulacionRepository.findByOfertaIdOfertaOrderByFechaPostulacionDesc(idOferta)
                .stream().map(PostulacionDTO::fromEntity).collect(Collectors.toList());
    }

    public List<PostulacionDTO> listarTodas() {
        return postulacionRepository.findAllByOrderByFechaPostulacionDesc()
                .stream().map(PostulacionDTO::fromEntity).collect(Collectors.toList());
    }

    public PostulacionDTO obtener(Integer idPostulacion) {
        return postulacionRepository.findById(idPostulacion)
                .map(PostulacionDTO::fromEntity)
                .orElseThrow(() -> new RuntimeException("Postulacion no encontrada con id: " + idPostulacion));
    }

    @Transactional
    public PostulacionDTO cambiarEstado(Integer idPostulacion, String estado) {
        Postulacion postulacion = postulacionRepository.findById(idPostulacion)
                .orElseThrow(() -> new RuntimeException("Postulacion no encontrada con id: " + idPostulacion));
        postulacion.setEstadoPostulacion(Mapeos.estadoPostulacionToInt(estado));
        return PostulacionDTO.fromEntity(postulacionRepository.save(postulacion));
    }

    @Transactional
    public void eliminar(Integer idPostulacion) {
        if (!postulacionRepository.existsById(idPostulacion)) {
            throw new RuntimeException("Postulacion no encontrada con id: " + idPostulacion);
        }
        postulacionRepository.deleteById(idPostulacion);
    }
}