package com.cvgenerator.security;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CsrfTokenRepository;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.UUID;

@Component
public class AccountSession {
    public static final String COOKIE = "GCV_SESSION";
    public static final String HEADER = "X-CV-Session";
    private static final String SESSION_KEY = AccountSession.class.getName() + ".key";

    private final SecurityContextRepository contextRepository;
    private final CsrfTokenRepository csrfTokens;

    public AccountSession(SecurityContextRepository contextRepository, CsrfTokenRepository csrfTokens) {
        this.contextRepository = contextRepository;
        this.csrfTokens = csrfTokens;
    }

    public String start(String email, HttpServletRequest request, HttpServletResponse response) {
        if (request.getSession(false) != null) {
            request.changeSessionId();
        }
        return save(email, request, response);
    }

    String save(String email, HttpServletRequest request, HttpServletResponse response) {
        csrfTokens.saveToken(csrfTokens.generateToken(request), request, response);
        String key = UUID.randomUUID().toString();
        request.getSession().setAttribute(SESSION_KEY, key);

        var context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(UsernamePasswordAuthenticationToken.authenticated(email, null, List.of()));
        SecurityContextHolder.setContext(context);
        contextRepository.saveContext(context, request, response);
        return key;
    }

    public String key(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        return session == null ? null : (String) session.getAttribute(SESSION_KEY);
    }
}
