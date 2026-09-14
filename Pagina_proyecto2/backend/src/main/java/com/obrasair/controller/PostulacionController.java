package com.obrasair.controller;

import com.obrasair.dto.CambiarEstadoRequest;
import com.obrasair.dto.MensajeResponse;
import com.obrasair.dto.PostulacionDTO;
import com.obrasair.service.PostulacionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/postulaciones")
@RequiredArgsConstructor
public class PostulacionController {

    private final PostulacionService postulacionService;

    @PostMapping("/{idOferta}")
    public ResponseEntity<PostulacionDTO> postular(@PathVariable Integer idOferta,
                                                   @RequestParam Long numDoc) {
        return ResponseEntity.ok(postulacionService.postular(idOferta, numDoc));
    }

    @GetMapping("/{idPostulacion}")
    public ResponseEntity<PostulacionDTO> obtener(@PathVariable Integer idPostulacion) {
        return ResponseEntity.ok(postulacionService.obtener(idPostulacion));
    }

    @PutMapping("/{idPostulacion}/estado")
    public ResponseEntity<PostulacionDTO> cambiarEstado(@PathVariable Integer idPostulacion,
                                                       @Valid @RequestBody CambiarEstadoRequest request) {
        return ResponseEntity.ok(postulacionService.cambiarEstado(idPostulacion, request.estadoPostulacion()));
    }

    @DeleteMapping("/{idPostulacion}")
    public ResponseEntity<MensajeResponse> eliminar(@PathVariable Integer idPostulacion) {
        postulacionService.eliminar(idPostulacion);
        return ResponseEntity.ok(new MensajeResponse("Postulacion eliminada"));
    }
}