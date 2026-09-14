package com.obrasair.controller;

import com.obrasair.dto.AdminPerfilDTO;
import com.obrasair.dto.ActualizarAdminPerfilRequest;
import com.obrasair.dto.ActualizarUsuarioRolRequest;
import com.obrasair.dto.AspiranteAdminDTO;
import com.obrasair.dto.CambiarEstadoRolRequest;
import com.obrasair.dto.EmpresaAdminDTO;
import com.obrasair.dto.MensajeResponse;
import com.obrasair.dto.OfertaDTO;
import com.obrasair.dto.PostulacionDTO;
import com.obrasair.dto.RegistroAspiranteRequest;
import com.obrasair.dto.RegistroEmpresaRequest;
import com.obrasair.dto.UsuarioDTO;
import com.obrasair.service.AdminService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.User;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/usuarios")
    public ResponseEntity<List<UsuarioDTO>> listarUsuarios() {
        return ResponseEntity.ok(adminService.listarUsuarios());
    }

    @PostMapping("/usuarios/aspirante")
    public ResponseEntity<MensajeResponse> crearAspirante(@Valid @RequestBody RegistroAspiranteRequest request) {
        adminService.crearAspirante(request);
        return ResponseEntity.ok(new MensajeResponse("Aspirante creado"));
    }

    @PostMapping("/usuarios/empresa")
    public ResponseEntity<MensajeResponse> crearEmpresa(@Valid @RequestBody RegistroEmpresaRequest request) {
        adminService.crearEmpresa(request);
        return ResponseEntity.ok(new MensajeResponse("Empresa creada"));
    }

    @PutMapping("/usuarios/{idRol}")
    public ResponseEntity<MensajeResponse> actualizarUsuario(@PathVariable Long idRol,
                                                             @Valid @RequestBody ActualizarUsuarioRolRequest request) {
        adminService.actualizarRol(idRol, request);
        return ResponseEntity.ok(new MensajeResponse("Usuario actualizado"));
    }

    @DeleteMapping("/usuarios/{idRol}")
    public ResponseEntity<MensajeResponse> eliminarUsuario(@PathVariable Long idRol) {
        adminService.eliminarUsuario(idRol);
        return ResponseEntity.ok(new MensajeResponse("Usuario eliminado"));
    }

    @PutMapping("/usuarios/{idRol}/estado")
    public ResponseEntity<MensajeResponse> cambiarEstado(@PathVariable Long idRol,
                                                         @RequestBody CambiarEstadoRolRequest request) {
        adminService.cambiarEstado(idRol, request.estadoRol());
        String mensaje = request.estadoRol() ? "Usuario activado" : "Usuario desactivado";
        return ResponseEntity.ok(new MensajeResponse(mensaje));
    }

    @GetMapping("/aspirantes")
    public ResponseEntity<List<AspiranteAdminDTO>> listarAspirantes() {
        return ResponseEntity.ok(adminService.listarAspirantes());
    }

    @GetMapping("/perfil")
    public ResponseEntity<AdminPerfilDTO> obtenerPerfil(@AuthenticationPrincipal User principal) {
        return ResponseEntity.ok(adminService.obtenerPerfil(principal.getUsername()));
    }

    @PutMapping("/perfil")
    public ResponseEntity<AdminPerfilDTO> actualizarPerfil(@AuthenticationPrincipal User principal,
                                                           @Valid @RequestBody ActualizarAdminPerfilRequest request) {
        return ResponseEntity.ok(adminService.actualizarPerfil(principal.getUsername(), request));
    }

    @GetMapping("/empresas")
    public ResponseEntity<List<EmpresaAdminDTO>> listarEmpresas() {
        return ResponseEntity.ok(adminService.listarEmpresas());
    }

    @PutMapping("/empresas/{nitEmpresa}/estado")
    public ResponseEntity<MensajeResponse> cambiarEstadoEmpresa(@PathVariable Long nitEmpresa,
                                                                @RequestBody CambiarEstadoRolRequest request) {
        adminService.cambiarEstadoEmpresa(nitEmpresa, request.estadoRol());
        String mensaje = request.estadoRol() ? "Empresa activada" : "Empresa desactivada";
        return ResponseEntity.ok(new MensajeResponse(mensaje));
    }

    @GetMapping("/ofertas")
    public ResponseEntity<List<OfertaDTO>> listarOfertas() {
        return ResponseEntity.ok(adminService.listarOfertas());
    }

    @DeleteMapping("/ofertas/{idOferta}")
    public ResponseEntity<MensajeResponse> eliminarOferta(@PathVariable Integer idOferta) {
        adminService.eliminarOferta(idOferta);
        return ResponseEntity.ok(new MensajeResponse("Oferta eliminada"));
    }

    @GetMapping("/postulaciones")
    public ResponseEntity<List<PostulacionDTO>> listarPostulaciones() {
        return ResponseEntity.ok(adminService.listarPostulaciones());
    }

    @DeleteMapping("/postulaciones/{idPostulacion}")
    public ResponseEntity<MensajeResponse> eliminarPostulacion(@PathVariable Integer idPostulacion) {
        adminService.eliminarPostulacion(idPostulacion);
        return ResponseEntity.ok(new MensajeResponse("Postulacion eliminada"));
    }
}