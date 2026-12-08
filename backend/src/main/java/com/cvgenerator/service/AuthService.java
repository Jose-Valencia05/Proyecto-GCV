package com.cvgenerator.service;

import com.cvgenerator.entity.User;
import com.cvgenerator.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.regex.Pattern;

@Service
public class AuthService {
    private static final Pattern EMAIL = Pattern.compile("[^\\s@]+@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\\.)+[a-z0-9][a-z0-9-]*[a-z0-9]", Pattern.CASE_INSENSITIVE);

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public User registerUser(String email, String rawPassword, String fullName) {
        email = email.strip().toLowerCase(Locale.ROOT);
        fullName = fullName.strip();
        if (fullName.isBlank() || fullName.length() > 255) throw new IllegalArgumentException("Escribe un nombre de hasta 255 caracteres.");
        if (email.length() > 255 || !EMAIL.matcher(email).matches()) throw new IllegalArgumentException("Escribe un correo con un dominio válido.");
        validateNewPassword(rawPassword);
        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("No se pudo crear la cuenta con estos datos.");
        }
        
        User user = new User();
        user.setEmail(email);
        user.setFullName(fullName);
        user.setRole("USER");
        user.setPassword(passwordEncoder.encode(rawPassword));
        
        return userRepository.save(user);
    }

    static void validateNewPassword(String password) {
        if (password == null || password.isBlank() || password.codePointCount(0, password.length()) < 12
                || password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new IllegalArgumentException("La contraseña debe tener al menos 12 caracteres y no superar 72 bytes.");
        }
    }

    @Transactional
    public User changePassword(String email, String currentPassword, String newPassword) {
        validateNewPassword(newPassword);
        User user = userRepository.findByEmailForUpdate(email)
                .orElseThrow(() -> new IllegalArgumentException("No se encontró la cuenta."));
        if (currentPassword == null || currentPassword.isEmpty() || user.getPassword() == null
                || !passwordEncoder.matches(currentPassword, user.getPassword())) {
            throw new IllegalArgumentException("La contraseña actual no es correcta.");
        }
        if (currentPassword.equals(newPassword)) throw new IllegalArgumentException("Elige una contraseña diferente.");
        user.setPassword(passwordEncoder.encode(newPassword));
        return user;
    }

    public boolean matchesCurrentPassword(User user, String password) {
        return user.getPassword() != null && passwordEncoder.matches(password, user.getPassword());
    }
}
