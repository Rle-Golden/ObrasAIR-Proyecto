package com.obrasair.controller;

import com.obrasair.dto.LoginRequest;
import com.obrasair.dto.LoginResponse;
import com.obrasair.dto.MensajeResponse;
import com.obrasair.dto.RegistroAspiranteRequest;
import com.obrasair.dto.RegistroEmpresaRequest;
import com.obrasair.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/registro/aspirante")
    public ResponseEntity<MensajeResponse> registrarAspirante(@Valid @RequestBody RegistroAspiranteRequest request) {
        authService.registrarAspirante(request);
        return ResponseEntity.ok(new MensajeResponse("Aspirante registrado con exito"));
    }

    @PostMapping("/registro/empresa")
    public ResponseEntity<MensajeResponse> registrarEmpresa(@Valid @RequestBody RegistroEmpresaRequest request) {
        authService.registrarEmpresa(request);
        return ResponseEntity.ok(new MensajeResponse("Empresa registrada con exito"));
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }
}