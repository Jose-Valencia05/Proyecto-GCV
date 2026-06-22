package com.cvgenerator.security;

import com.cvgenerator.entity.User;
import com.cvgenerator.repository.UserRepository;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;

import java.io.IOException;
import java.util.Optional;

@Component
public class OAuth2AuthenticationSuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private UserRepository userRepository;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
                                        Authentication authentication) throws IOException, ServletException {
        OAuth2User oauth2User = (OAuth2User) authentication.getPrincipal();
        
        String email = oauth2User.getAttribute("email");
        if (email == null) {
            String providerId = oauth2User.getName();
            Optional<User> userOpt = userRepository.findByProviderId(providerId);
            if (userOpt.isPresent()) {
                email = userOpt.get().getEmail();
            } else {
                // If this happens, it's an edge case where CustomOAuth2UserService didn't save or we couldn't find it.
                email = providerId + "@unknown.com";
            }
        }
        
        String token = jwtUtil.generateToken(email);

        // Redirect to Frontend with Token
        String targetUrl = UriComponentsBuilder.fromUriString("http://localhost:3000/generator")
                .queryParam("token", token)
                .build().toUriString();

        getRedirectStrategy().sendRedirect(request, response, targetUrl);
    }
}
