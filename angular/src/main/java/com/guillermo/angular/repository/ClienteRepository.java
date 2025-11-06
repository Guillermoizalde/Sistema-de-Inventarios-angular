package com.guillermo.angular.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.guillermo.angular.entity.Cliente;

public interface ClienteRepository extends JpaRepository<Cliente, Long>{

    // Puedes agregar métodos personalizados si los necesitas, por ejemplo:
    
    Optional<Cliente> findByCorreoElectronico(String correoElectronico);

    Optional<Cliente> findByCelular(String celular);

    boolean existsByCorreoElectronico(String correoElectronico);

    boolean existsByCelular(String celular);

}
