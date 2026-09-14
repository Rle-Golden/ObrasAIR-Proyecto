package com.obrasair.controller;

import com.obrasair.dto.MensajeResponse;
import com.obrasair.dto.RestablecerContrasenaRequest;
import com.obrasair.dto.SolicitarRecuperacionRequest;
import com.obrasair.service.RecuperacionContrasenaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/recuperacion")
@RequiredArgsConstructor
public class RecuperacionContrasenaController {

    private final RecuperacionContrasenaService recuperacionService;

    @PostMapping("/solicitar")
    public ResponseEntity<MensajeResponse> solicitar(@Valid @RequestBody SolicitarRecuperacionRequest request) {
        String destinatario = recuperacionService.solicitar(request.usuario());
        if (destinatario == null) {
            return ResponseEntity.ok(new MensajeResponse(
                    "Si el correo esta registrado, recibiras un codigo de recuperacion"));
        }
        return ResponseEntity.ok(new MensajeResponse(
                "Se enviara un codigo de recuperacion a este correo: " + destinatario));
    }

    @PostMapping("/restablecer")
    public ResponseEntity<MensajeResponse> restablecer(@Valid @RequestBody RestablecerContrasenaRequest request) {
        recuperacionService.restablecer(request.usuario(), request.codigo(), request.nuevaContrasena());
        return ResponseEntity.ok(new MensajeResponse("Contrasena restablecida, ya puedes iniciar sesion"));
    }
}