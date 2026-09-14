package com.obrasair.service;

import com.obrasair.dto.HojaVidaDTO;
import com.obrasair.entity.HojaVida;
import com.obrasair.entity.Usuario;
import com.obrasair.repository.HojaVidaRepository;
import com.obrasair.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class HojaVidaService {

    private static final Set<String> FORMATOS_PERMITIDOS = Set.of("pdf", "doc", "docx");

    private final HojaVidaRepository hojaVidaRepository;
    private final UsuarioRepository usuarioRepository;

    @Transactional
    public HojaVidaDTO subir(Long numDoc, MultipartFile archivo) {
        String formato = extraerFormato(archivo.getOriginalFilename());
        if (!FORMATOS_PERMITIDOS.contains(formato)) {
            throw new RuntimeException("Formato no permitido. Usa pdf, doc o docx");
        }

        Usuario usuario = usuarioRepository.findByNumeroDocumento(numDoc)
                .orElseThrow(() -> new RuntimeException("Aspirante no encontrado con documento: " + numDoc));

        try {
            hojaVidaRepository.deleteByNumeroDocumento(numDoc);

            HojaVida hojaVida = new HojaVida();
            hojaVida.setNumeroDocumento(numDoc);
            hojaVida.setArchivoHojaVida(archivo.getBytes());
            hojaVida.setNombreArchivo(archivo.getOriginalFilename() != null
                    ? archivo.getOriginalFilename() : "hoja-de-vida." + formato);
            hojaVida.setFormatoArchivo(formato);
            hojaVida.setFechaSubida(LocalDateTime.now());
            hojaVida.setEstadoHojaVida(true);

            return HojaVidaDTO.fromEntity(hojaVidaRepository.save(hojaVida));
        } catch (IOException e) {
            throw new RuntimeException("No se pudo guardar el archivo: " + e.getMessage());
        }
    }

    public HojaVidaDTO obtenerMetadata(Long numDoc) {
        return hojaVidaRepository.findFirstByNumeroDocumentoOrderByIdHojaVidaDesc(numDoc)
                .map(HojaVidaDTO::fromEntity).orElse(null);
    }

    public Resource descargar(Long numDoc) {
        HojaVida hojaVida = hojaVidaRepository.findFirstByNumeroDocumentoOrderByIdHojaVidaDesc(numDoc)
                .orElseThrow(() -> new RuntimeException("El aspirante no tiene hoja de vida registrada"));
        return new ByteArrayResource(hojaVida.getArchivoHojaVida());
    }

    @Transactional
    public void eliminar(Long numDoc) {
        if (hojaVidaRepository.findFirstByNumeroDocumentoOrderByIdHojaVidaDesc(numDoc).isEmpty()) {
            throw new RuntimeException("El aspirante no tiene hoja de vida registrada");
        }
        hojaVidaRepository.deleteByNumeroDocumento(numDoc);
    }

    private String extraerFormato(String nombreOriginal) {
        if (nombreOriginal == null || !nombreOriginal.contains(".")) {
            throw new RuntimeException("El archivo no tiene extension");
        }
        return nombreOriginal.substring(nombreOriginal.lastIndexOf('.') + 1).toLowerCase();
    }
}