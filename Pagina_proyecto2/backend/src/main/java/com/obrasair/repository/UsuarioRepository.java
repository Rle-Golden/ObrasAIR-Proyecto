package com.obrasair.repository;

import com.obrasair.entity.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    Optional<Usuario> findByEmailUsuario(String emailUsuario);

    boolean existsByEmailUsuario(String emailUsuario);

    boolean existsByNumeroDocumento(Long numeroDocumento);

    Optional<Usuario> findByNumeroDocumento(Long numeroDocumento);

    List<Usuario> findByRolTipoRol(String tipoRol);

    List<Usuario> findAllByOrderByEmailUsuarioAsc();
}