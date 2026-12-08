package com.cvgenerator.service;

import com.cvgenerator.entity.User;
import com.cvgenerator.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public User registerUser(String email, String rawPassword, String fullName) {
        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("Email is already in use");
        }
        
        User user = new User();
        user.setEmail(email);
        user.setFullName(fullName);
        user.setRole("USER");
        user.setPassword(passwordEncoder.encode(rawPassword));
        
        return userRepository.save(user);
    }

}
