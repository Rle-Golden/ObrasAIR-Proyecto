package com.obrasair.controller;

import com.obrasair.dto.MensajeResponse;
import com.obrasair.dto.OfertaDTO;
import com.obrasair.service.OfertaService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ofertas")
@RequiredArgsConstructor
public class OfertaController {

    private final OfertaService ofertaService;

    @GetMapping
    public ResponseEntity<List<OfertaDTO>> listar() {
        return ResponseEntity.ok(ofertaService.listar());
    }

    @GetMapping("/{idOferta}")
    public ResponseEntity<OfertaDTO> obtener(@PathVariable Integer idOferta) {
        return ResponseEntity.ok(ofertaService.obtener(idOferta));
    }

    @PostMapping
    public ResponseEntity<OfertaDTO> crear(@RequestBody OfertaDTO dto) {
        return ResponseEntity.ok(ofertaService.crear(dto));
    }

    @PutMapping("/{idOferta}")
    public ResponseEntity<OfertaDTO> actualizar(@PathVariable Integer idOferta,
                                                @RequestBody OfertaDTO dto) {
        return ResponseEntity.ok(ofertaService.actualizar(idOferta, dto));
    }

    @DeleteMapping("/{idOferta}")
    public ResponseEntity<MensajeResponse> eliminar(@PathVariable Integer idOferta) {
        ofertaService.eliminar(idOferta);
        return ResponseEntity.ok(new MensajeResponse("Oferta eliminada"));
    }
}