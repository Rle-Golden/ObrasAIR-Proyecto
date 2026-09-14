package com.obrasair.controller;

import com.obrasair.dto.AspiranteDTO;
import com.obrasair.dto.HojaVidaDTO;
import com.obrasair.dto.MensajeResponse;
import com.obrasair.dto.PostulacionDTO;
import com.obrasair.service.AspiranteService;
import com.obrasair.service.HojaVidaService;
import com.obrasair.service.PostulacionService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/aspirantes")
@RequiredArgsConstructor
public class AspiranteController {

    private final AspiranteService aspiranteService;
    private final HojaVidaService hojaVidaService;
    private final PostulacionService postulacionService;

    @GetMapping("/{numDoc}")
    public ResponseEntity<AspiranteDTO> obtenerPerfil(@PathVariable Long numDoc) {
        return ResponseEntity.ok(aspiranteService.obtenerPerfil(numDoc));
    }

    @PutMapping("/{numDoc}")
    public ResponseEntity<AspiranteDTO> actualizarPerfil(@PathVariable Long numDoc,
                                                         @RequestBody AspiranteDTO dto) {
        return ResponseEntity.ok(aspiranteService.actualizarPerfil(numDoc, dto));
    }

    @GetMapping("/{numDoc}/postulaciones")
    public ResponseEntity<List<PostulacionDTO>> listarPostulaciones(@PathVariable Long numDoc) {
        return ResponseEntity.ok(postulacionService.listarPorAspirante(numDoc));
    }

    @PostMapping(value = "/{numDoc}/hoja-vida", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<HojaVidaDTO> subirHojaVida(@PathVariable Long numDoc,
                                                     @RequestParam("archivo") MultipartFile archivo) {
        return ResponseEntity.ok(hojaVidaService.subir(numDoc, archivo));
    }

    @GetMapping("/{numDoc}/hoja-vida")
    public ResponseEntity<HojaVidaDTO> obtenerHojaVida(@PathVariable Long numDoc) {
        HojaVidaDTO dto = hojaVidaService.obtenerMetadata(numDoc);
        return dto != null ? ResponseEntity.ok(dto) : ResponseEntity.noContent().build();
    }

    @GetMapping("/{numDoc}/hoja-vida/descargar")
    public ResponseEntity<Resource> descargarHojaVida(@PathVariable Long numDoc) {
        HojaVidaDTO meta = hojaVidaService.obtenerMetadata(numDoc);
        Resource recurso = hojaVidaService.descargar(numDoc);
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + meta.nombreArchivo() + "\"")
                .body(recurso);
    }

    @DeleteMapping("/{numDoc}/hoja-vida")
    public ResponseEntity<MensajeResponse> eliminarHojaVida(@PathVariable Long numDoc) {
        hojaVidaService.eliminar(numDoc);
        return ResponseEntity.ok(new MensajeResponse("Hoja de vida eliminada"));
    }
}