package com.cvgenerator.controller;

import com.cvgenerator.entity.User;
import com.cvgenerator.repository.UserRepository;
import com.cvgenerator.security.AccountSession;
import com.cvgenerator.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {
    private final AuthService authService;
    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final AccountSession sessions;

    @GetMapping("/csrf")
    public ResponseEntity<Map<String, String>> csrf(CsrfToken csrf) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(Map.of("csrf", csrf.getToken()));
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Registration fields, HttpServletRequest request,
                                      HttpServletResponse response) {
        String email = fields.email();
        String password = fields.password();
        String fullName = fields.fullName();
        if (email == null || password == null || fullName == null) return missingFields();
        if (!Boolean.TRUE.equals(fields.acceptedPolicies())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Confirma que leíste el aviso de privacidad y los términos."));
        }

        try {
            User user = authService.registerUser(email, password, fullName);
            return sessionResponse(HttpStatus.CREATED, user, sessions.start(user, request, response));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (DataIntegrityViolationException e) {
            return ResponseEntity.badRequest().body(Map.of("error", "No se pudo crear la cuenta con estos datos."));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> fields, HttpServletRequest request,
                                   HttpServletResponse response) {
        String email = fields.get("email");
        String password = fields.get("password");
        if (email == null || password == null) return missingFields();

        try {
            Authentication authentication = authenticationManager.authenticate(
                    UsernamePasswordAuthenticationToken.unauthenticated(email.strip(), password));
            User user = userRepository.findByEmail(authentication.getName()).orElse(null);
            if (user != null && authService.matchesCurrentPassword(user, password)) {
                return sessionResponse(HttpStatus.OK, user, sessions.start(user, request, response));
            }
        } catch (AuthenticationException e) {
            return invalidCredentials();
        }
        return invalidCredentials();
    }

    @GetMapping("/me")
    public ResponseEntity<?> getMe(Authentication authentication, HttpServletRequest request) {
        String key = sessions.key(request);
        if (authentication == null || !authentication.isAuthenticated() || key == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Inicia sesión para continuar."));
        }
        return sessions.currentAccount(request)
                .<ResponseEntity<?>>map(user -> sessionResponse(HttpStatus.OK, user, key))
                .orElseGet(() -> ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Inicia sesión para continuar.")));
    }

    @PostMapping("/password")
    public ResponseEntity<?> changePassword(Authentication authentication, @RequestBody PasswordChange fields,
                                            HttpServletRequest request, HttpServletResponse response) {
        try {
            User user = authService.changePassword(authentication.getName(), fields.currentPassword(), fields.newPassword());
            return sessionResponse(HttpStatus.OK, user, sessions.start(user, request, response));
        } catch (IllegalArgumentException error) {
            return ResponseEntity.badRequest().body(Map.of("error", error.getMessage()));
        }
    }

    private ResponseEntity<Map<String, Object>> sessionResponse(HttpStatus status, User user, String key) {
        return ResponseEntity.status(status).cacheControl(CacheControl.noStore()).body(Map.of(
                "sessionKey", key,
                "user", Map.of("id", user.getId(), "email", user.getEmail(), "fullName", user.getFullName(),
                        "downloadCredits", user.getDownloadCredits(), "hasPassword", user.getPassword() != null,
                        "avatarUrl", user.getAvatarUrl() != null ? user.getAvatarUrl() : "")));
    }

    private ResponseEntity<Map<String, String>> missingFields() {
        return ResponseEntity.badRequest().body(Map.of("error", "Completa los campos obligatorios."));
    }

    private ResponseEntity<Map<String, String>> invalidCredentials() {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Correo o contraseña incorrectos."));
    }

    public record Registration(String email, String password, String fullName, Boolean acceptedPolicies) {}
    public record PasswordChange(String currentPassword, String newPassword) {}
}
