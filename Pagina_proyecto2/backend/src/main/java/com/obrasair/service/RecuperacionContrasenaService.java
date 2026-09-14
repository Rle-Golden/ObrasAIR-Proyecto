package com.obrasair.service;

import com.obrasair.entity.CodigoRecuperacion;
import com.obrasair.entity.Usuario;
import com.obrasair.repository.CodigoRecuperacionRepository;
import com.obrasair.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class RecuperacionContrasenaService {

    private static final Logger log = LoggerFactory.getLogger(RecuperacionContrasenaService.class);
    private static final SecureRandom RANDOM = new SecureRandom();

    private final UsuarioRepository usuarioRepository;
    private final CodigoRecuperacionRepository codigoRepository;
    private final PasswordEncoder passwordEncoder;
    private final JavaMailSender mailSender;

    @Value("${app.codigo.expiration-minutes:10}")
    private int expirationMinutes;

    @Value("${app.mail.from}")
    private String from;

    @Transactional
    public String solicitar(String correoUsuario) {
        Usuario usuario = usuarioRepository.findByEmailUsuario(correoUsuario).orElse(null);
        if (usuario == null) {
            return null;
        }

        String destinatario = usuario.getEmailUsuario();

        String codigo = String.format("%06d", RANDOM.nextInt(1_000_000));

        CodigoRecuperacion codigoRecuperacion = new CodigoRecuperacion();
        codigoRecuperacion.setIdRol(usuario.getNumeroDocumento());
        codigoRecuperacion.setCodigo(codigo);
        codigoRecuperacion.setFechaExpiracion(LocalDateTime.now().plusMinutes(expirationMinutes));
        codigoRecuperacion.setUsado(false);
        codigoRepository.save(codigoRecuperacion);

        enviarCorreo(destinatario, codigo);
        return destinatario;
    }

    @Transactional
    public void restablecer(String correoUsuario, String codigo, String nuevaContrasena) {
        Usuario usuario = usuarioRepository.findByEmailUsuario(correoUsuario)
                .orElseThrow(() -> new RuntimeException("Codigo invalido o expirado"));

        CodigoRecuperacion registro = codigoRepository
                .findFirstByIdRolAndUsadoFalseOrderByIdCodigoDesc(usuario.getNumeroDocumento())
                .orElseThrow(() -> new RuntimeException("Codigo invalido o expirado"));

        if (Boolean.TRUE.equals(registro.getUsado())) {
            throw new RuntimeException("Este codigo ya fue utilizado");
        }

        if (registro.getFechaExpiracion().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("El codigo ha expirado, solicita uno nuevo");
        }

        if (!registro.getCodigo().equals(codigo)) {
            throw new RuntimeException("El codigo es incorrecto");
        }

        usuario.setPasswordUsuario(passwordEncoder.encode(nuevaContrasena));
        usuarioRepository.save(usuario);

        registro.setUsado(true);
        codigoRepository.save(registro);
    }

    private void enviarCorreo(String destinatario, String codigo) {
        try {
            SimpleMailMessage mensaje = new SimpleMailMessage();
            mensaje.setFrom(from);
            mensaje.setTo(destinatario);
            mensaje.setSubject("Tu codigo para restablecer la contrasena - ObrasAir");
            mensaje.setText("Hola,\n\n"
                    + "Recibimos una solicitud para restablecer la contrasena de tu cuenta en ObrasAir.\n\n"
                    + "Tu codigo de verificacion es: " + codigo + "\n\n"
                    + "Tienes " + expirationMinutes + " minutos para usarlo. "
                    + "Si no solicitaste este cambio, ignora este correo.\n\n"
                    + "ObrasAir");
            mailSender.send(mensaje);
        } catch (RuntimeException ex) {
            // En modo desarrollo se muestra el codigo en la consola del backend
            // por si aun no se configuran las credenciales SMTP.
            log.warn("No se pudo enviar el correo a {}: {}", destinatario, ex.getMessage());
            log.info("=== CODIGO DE RECUPERACION para {}: {} ===", destinatario, codigo);
        }
    }
}