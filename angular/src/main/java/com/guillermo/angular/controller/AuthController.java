package com.guillermo.angular.controller;

import com.guillermo.angular.entity.User;
import com.guillermo.angular.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:4200")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        String username = body.get("username");
        String password = body.get("password");

        Optional<User> optionalUser = userRepository.findByUsername(username);

        if (optionalUser.isEmpty()) {
            return ResponseEntity.status(401).body(Map.of("mensaje", "Usuario no encontrado"));
        }

        User user = optionalUser.get();

        if (!passwordEncoder.matches(password, user.getPassword())) {
            return ResponseEntity.status(401).body(Map.of("mensaje", "Contraseña incorrecta"));
        }

        // 🔐 Simulamos un token JWT (más adelante puedes reemplazarlo por un JWT real)
        String fakeToken = "fake-jwt-token-" + System.currentTimeMillis();

        return ResponseEntity.ok(Map.of(
                "token", fakeToken,
                "usuario", user.getUsername(),
                "roles", user.getRoles()
        ));
    }
}
