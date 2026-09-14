package com.obrasair.security;

import com.obrasair.entity.Usuario;
import com.obrasair.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserDetailsServiceImpl implements UserDetailsService {

    private final UsuarioRepository usuarioRepository;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        Usuario usuario = usuarioRepository.findByEmailUsuario(email)
                .orElseThrow(() -> new UsernameNotFoundException("Usuario no encontrado: " + email));

        String tipoRol = usuario.getRol() != null ? usuario.getRol().getTipoRol() : null;
        String slug = "Administrador".equals(tipoRol) ? "admin"
                : "Representante De Empresa".equals(tipoRol) ? "empresa"
                : "aspirante";

        List<SimpleGrantedAuthority> authorities =
                List.of(new SimpleGrantedAuthority("ROLE_" + slug));

        return new User(usuario.getEmailUsuario(), usuario.getPasswordUsuario(), usuario.getEstadoUsuario(),
                true, true, true, authorities);
    }
}