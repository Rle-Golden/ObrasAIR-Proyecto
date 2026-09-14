package com.obrasair.controller;

import com.obrasair.dto.EmpresaDTO;
import com.obrasair.dto.OfertaDTO;
import com.obrasair.dto.PostulacionDTO;
import com.obrasair.service.EmpresaService;
import com.obrasair.service.OfertaService;
import com.obrasair.service.PostulacionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/empresas")
@RequiredArgsConstructor
public class EmpresaController {

    private final EmpresaService empresaService;
    private final OfertaService ofertaService;
    private final PostulacionService postulacionService;

    @GetMapping("/{nit}")
    public ResponseEntity<EmpresaDTO> obtenerPerfil(@PathVariable Long nit) {
        return ResponseEntity.ok(empresaService.obtenerPerfil(nit));
    }

    @PutMapping("/{nit}")
    public ResponseEntity<EmpresaDTO> actualizarPerfil(@PathVariable Long nit,
                                                       @RequestBody EmpresaDTO dto) {
        return ResponseEntity.ok(empresaService.actualizarPerfil(nit, dto));
    }

    @GetMapping("/{nit}/ofertas")
    public ResponseEntity<List<OfertaDTO>> listarOfertas(@PathVariable Long nit) {
        return ResponseEntity.ok(ofertaService.listarPorEmpresa(nit));
    }

    @GetMapping("/{nit}/postulaciones")
    public ResponseEntity<List<PostulacionDTO>> listarPostulaciones(@PathVariable Long nit) {
        return ResponseEntity.ok(postulacionService.listarPorEmpresa(nit));
    }

    @GetMapping("/{nit}/ofertas/{idOferta}/postulaciones")
    public ResponseEntity<List<PostulacionDTO>> listarPostulacionesDeOferta(@PathVariable Long nit,
                                                                            @PathVariable Integer idOferta) {
        return ResponseEntity.ok(postulacionService.listarPorOferta(idOferta));
    }
}