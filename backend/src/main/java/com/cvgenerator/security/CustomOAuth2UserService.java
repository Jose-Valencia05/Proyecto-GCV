package com.cvgenerator.security;

import com.cvgenerator.entity.User;
import com.cvgenerator.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.user.DefaultOAuth2User;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Optional;

@Service
public class CustomOAuth2UserService extends DefaultOAuth2UserService {

    @Autowired
    private UserRepository userRepository;

    @Override
    public OAuth2User loadUser(OAuth2UserRequest userRequest) throws OAuth2AuthenticationException {
        OAuth2User oauth2User = super.loadUser(userRequest);
        
        String provider = userRequest.getClientRegistration().getRegistrationId().toUpperCase();
        String providerId = oauth2User.getName();
        String email = oauth2User.getAttribute("email");
        String name = oauth2User.getAttribute("name");
        String avatarUrl = oauth2User.getAttribute("picture"); // Google
        
        if (avatarUrl == null) {
            avatarUrl = oauth2User.getAttribute("avatar_url"); // GitHub
        }

        if (email == null) {
            // Some providers (like GitHub) might not return email if it's private,
            // or you need to do a separate request. We'll use a dummy email if null.
            email = providerId + "@" + provider.toLowerCase() + ".com";
        }

        Optional<User> userOptional = userRepository.findByEmail(email);
        User user;

        if (userOptional.isPresent()) {
            user = userOptional.get();
            // Update provider info if they login with Google/Github but had local account
            if ("LOCAL".equals(user.getAuthProvider())) {
                user.setAuthProvider(provider);
                user.setProviderId(providerId);
            }
            if (avatarUrl != null) {
                user.setAvatarUrl(avatarUrl);
            }
        } else {
            user = new User();
            user.setEmail(email);
            user.setFullName(name != null ? name : "User");
            user.setAuthProvider(provider);
            user.setProviderId(providerId);
            user.setAvatarUrl(avatarUrl);
        }

        userRepository.save(user);

        var attributes = new HashMap<>(oauth2User.getAttributes());
        attributes.put("gcvAccountEmail", user.getEmail());
        return new DefaultOAuth2User(oauth2User.getAuthorities(), attributes, "gcvAccountEmail");
    }
}
