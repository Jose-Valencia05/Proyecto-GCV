package com.cvgenerator.security;

import com.cvgenerator.repository.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;

@Component
public class OAuth2AuthenticationSuccessHandler extends SimpleUrlAuthenticationSuccessHandler {
    private final AccountSession sessions;
    private final UserRepository users;

    public OAuth2AuthenticationSuccessHandler(AccountSession sessions, UserRepository users) {
        this.sessions = sessions;
        this.users = users;
    }

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
                                        Authentication authentication) throws IOException {
        var user = users.findByEmail(authentication.getName());
        if (user.isEmpty()) {
            request.getSession().invalidate();
            getRedirectStrategy().sendRedirect(request, response, "/auth?oauth=error");
            return;
        }
        sessions.save(user.get(), request, response);
        getRedirectStrategy().sendRedirect(request, response, "/generator");
    }
}
