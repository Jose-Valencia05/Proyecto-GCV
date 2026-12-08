package com.cvgenerator.security;

import com.cvgenerator.entity.User;
import com.cvgenerator.repository.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CsrfTokenRepository;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.UUID;

@Component
public class AccountSession {
    public static final String COOKIE = "GCV_SESSION";
    public static final String HEADER = "X-CV-Session";
    private static final String SESSION_KEY = AccountSession.class.getName() + ".key";

    private final SecurityContextRepository contextRepository;
    private final CsrfTokenRepository csrfTokens;
    private final UserRepository users;

    public AccountSession(SecurityContextRepository contextRepository, CsrfTokenRepository csrfTokens, UserRepository users) {
        this.contextRepository = contextRepository;
        this.csrfTokens = csrfTokens;
        this.users = users;
    }

    public String start(User user, HttpServletRequest request, HttpServletResponse response) {
        if (request.getSession(false) != null) {
            request.changeSessionId();
        }
        return save(user, request, response);
    }

    String save(User user, HttpServletRequest request, HttpServletResponse response) {
        csrfTokens.saveToken(csrfTokens.generateToken(request), request, response);
        String key = UUID.randomUUID().toString();
        request.getSession().setAttribute(SESSION_KEY, new Binding(key, user.getId(), user.getEmail(), passwordStamp(user)));

        var context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(UsernamePasswordAuthenticationToken.authenticated(user.getEmail(), null, List.of()));
        SecurityContextHolder.setContext(context);
        contextRepository.saveContext(context, request, response);
        return key;
    }

    public String key(HttpServletRequest request) {
        return binding(request).map(Binding::key).orElse(null);
    }

    public Optional<User> currentAccount(HttpServletRequest request) {
        return binding(request).flatMap(saved -> users.findByEmail(saved.email())
                .filter(user -> Objects.equals(user.getId(), saved.userId()) && passwordStamp(user).equals(saved.stamp())));
    }

    private Optional<Binding> binding(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        Object saved = session == null ? null : session.getAttribute(SESSION_KEY);
        return saved instanceof Binding binding ? Optional.of(binding) : Optional.empty();
    }

    private static String passwordStamp(User user) {
        try {
            var digest = MessageDigest.getInstance("SHA-256").digest(
                    Objects.toString(user.getPassword(), "").getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException impossible) {
            throw new IllegalStateException(impossible);
        }
    }

    private record Binding(String key, Long userId, String email, String stamp) {}
}
