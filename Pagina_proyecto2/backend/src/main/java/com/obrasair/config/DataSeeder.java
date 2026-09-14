package com.obrasair.config;

import com.obrasair.entity.Rol;
import com.obrasair.entity.Usuario;
import com.obrasair.repository.RolRepository;
import com.obrasair.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private static final String[] TIPOS_ROL = {
            "Administrador", "Aspirante", "Representante De Empresa"
    };

    private final RolRepository rolRepository;
    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        for (String tipo : TIPOS_ROL) {
            if (!rolRepository.existsByTipoRol(tipo)) {
                Rol rol = new Rol();
                rol.setTipoRol(tipo);
                rol.setEstadoRol(true);
                rolRepository.save(rol);
            }
        }

        if (!usuarioRepository.existsByEmailUsuario("admin@obrasair.com")) {
            Rol rolAdmin = rolRepository.findByTipoRol("Administrador")
                    .orElseThrow(() -> new RuntimeException("No existe el rol Administrador"));

            Usuario admin = new Usuario();
            admin.setIdUsuario(1L);
            admin.setNumeroDocumento(777777L);
            admin.setRol(rolAdmin);
            admin.setTipoDocumento("(CC) Cedula de Ciudadania");
            admin.setPrimerNombre("Admin");
            admin.setPrimerApellido("ObrasAir");
            admin.setEmailUsuario("admin@obrasair.com");
            admin.setTelefonoUsuario(0L);
            admin.setDireccionUsuario("ObrasAir HQ");
            admin.setPasswordUsuario(passwordEncoder.encode("Admin123!"));
            admin.setEstadoUsuario(true);
            usuarioRepository.save(admin);
        }
    }
}