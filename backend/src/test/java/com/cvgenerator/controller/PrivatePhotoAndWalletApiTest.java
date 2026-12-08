package com.cvgenerator.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.cvgenerator.entity.Asset;
import com.cvgenerator.entity.Summary;
import com.cvgenerator.entity.Tag;
import com.cvgenerator.entity.TransactionLedger;
import com.cvgenerator.entity.User;
import com.cvgenerator.repository.AssetRepository;
import com.cvgenerator.repository.SummaryRepository;
import com.cvgenerator.repository.TagRepository;
import com.cvgenerator.repository.TransactionLedgerRepository;
import com.cvgenerator.repository.UserRepository;
import com.cvgenerator.security.AccountSession;
import com.cvgenerator.security.CustomOAuth2UserService;
import com.cvgenerator.security.CustomUserDetailsService;
import com.cvgenerator.security.OAuth2AuthenticationSuccessHandler;
import com.cvgenerator.security.SecurityConfig;
import com.cvgenerator.service.AssetService;
import com.cvgenerator.service.AuthService;
import com.cvgenerator.service.SummaryService;
import com.cvgenerator.service.TagService;
import com.cvgenerator.service.WalletService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Optional;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest({AssetController.class, WalletController.class, AuthController.class, TagController.class, SummaryController.class})
@Import({SecurityConfig.class, AccountSession.class, CustomUserDetailsService.class, OAuth2AuthenticationSuccessHandler.class,
        AssetService.class, WalletService.class, AuthService.class, TagService.class, SummaryService.class})
class PrivatePhotoAndWalletApiTest {
    private static final String OWNER = "owner@example.test";
    private static final String OTHER_ACCOUNT = "other@example.test";

    @TempDir static Path photos;
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired PasswordEncoder passwords;
    @Autowired OAuth2AuthenticationSuccessHandler oauthSuccess;
    @MockBean AssetRepository assets;
    @MockBean UserRepository users;
    @MockBean TransactionLedgerRepository ledger;
    @MockBean CustomOAuth2UserService oauth;
    @MockBean TagRepository tags;
    @MockBean SummaryRepository summaries;

    private User owner;

    @DynamicPropertySource
    static void testProperties(DynamicPropertyRegistry properties) {
        properties.add("cv.photos.directory", () -> photos.toString());
    }

    @BeforeEach
    void accounts() {
        owner = account(1L, OWNER);
        when(users.findByEmail(OWNER)).thenReturn(Optional.of(owner));
        when(users.findByEmail(OTHER_ACCOUNT)).thenReturn(Optional.of(account(2L, OTHER_ACCOUNT)));
    }

    @Test
    void servesNormalizedPhotoOnlyToItsOwner() throws Exception {
        var ownerSession = login(OWNER);
        var otherSession = login(OTHER_ACCOUNT);
        byte[] jpeg = image("jpeg", 48, 24);
        mvc.perform(multipart("/api/cv/upload-photo")
                        .file(new MockMultipartFile("file", "foto.jpg", "image/jpeg", jpeg))
                        .session(ownerSession.http()).header(AccountSession.HEADER, ownerSession.key())
                        .header("X-CSRF-TOKEN", csrf(ownerSession.http())))
                .andExpect(status().isOk());

        ArgumentCaptor<Asset> saved = ArgumentCaptor.forClass(Asset.class);
        verify(assets).save(saved.capture());
        Asset asset = saved.getValue();
        assertThat(asset.getUser()).isSameAs(owner);
        assertThat(asset.getFileName()).endsWith(".png");
        assertThat(asset.getUrl()).isEqualTo("/api/cv/photos/" + asset.getFileName());
        when(assets.existsByFileNameAndUser_Email(asset.getFileName(), OWNER)).thenReturn(true);

        byte[] response = mvc.perform(get(asset.getUrl()).session(ownerSession.http()).header(AccountSession.HEADER, ownerSession.key()))
                .andExpect(status().isOk())
                .andExpect(content().contentType("image/png"))
                .andExpect(header().string(HttpHeaders.CACHE_CONTROL, containsString("no-store")))
                .andExpect(header().string("X-Content-Type-Options", "nosniff"))
                .andReturn().getResponse().getContentAsByteArray();
        assertThat(ImageIO.read(new ByteArrayInputStream(response)).getWidth()).isEqualTo(48);
        mvc.perform(get(asset.getUrl())).andExpect(status().is4xxClientError());
        mvc.perform(get(asset.getUrl()).session(otherSession.http()).header(AccountSession.HEADER, otherSession.key()))
                .andExpect(status().isNotFound());
        mvc.perform(get("/uploads/" + asset.getFileName()).session(ownerSession.http()))
                .andExpect(status().isForbidden());
    }

    @Test
    void normalizesAnExistingJpegOnThePrivateApi() throws Exception {
        var session = login(OWNER);
        String fileName = UUID.randomUUID() + ".jpg";
        Files.write(photos.resolve(fileName), image("jpeg", 1300, 650));
        when(assets.existsByFileNameAndUser_Email(fileName, OWNER)).thenReturn(true);

        byte[] response = mvc.perform(get("/api/cv/photos/" + fileName).session(session.http()).header(AccountSession.HEADER, session.key()))
                .andExpect(status().isOk())
                .andExpect(content().contentType("image/png"))
                .andReturn().getResponse().getContentAsByteArray();
        assertThat(ImageIO.read(new ByteArrayInputStream(response)).getWidth()).isEqualTo(1024);
    }

    @Test
    void rejectsUnrecognizedBytesAndOversizedDimensionsBeforeSaving() throws Exception {
        var session = login(OWNER);
        var textFile = new MockMultipartFile("file", "foto.jpg", "image/jpeg",
                "archivo de prueba".getBytes(StandardCharsets.UTF_8));
        var oversized = new MockMultipartFile("file", "foto.png", "image/png", image("png", 4097, 1));
        for (MockMultipartFile file : new MockMultipartFile[]{textFile, oversized}) {
            mvc.perform(multipart("/api/cv/upload-photo").file(file).session(session.http())
                            .header(AccountSession.HEADER, session.key()).header("X-CSRF-TOKEN", csrf(session.http())))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.error").isString());
        }
        verifyNoInteractions(assets);
    }

    @Test
    void disablesPurchasesAndKeepsDebitsAvailableByDefault() throws Exception {
        var session = login(OWNER);
        owner.setDownloadCredits(2);
        mvc.perform(get("/api/wallet/purchase/status").session(session.http()).header(AccountSession.HEADER, session.key()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.available").value(false));
        for (String purchase : new String[]{"starter-pack", "refill"}) {
            mvc.perform(post("/api/wallet/purchase/" + purchase).session(session.http())
                            .header(AccountSession.HEADER, session.key()).header("X-CSRF-TOKEN", csrf(session.http())))
                    .andExpect(status().isServiceUnavailable());
        }
        assertThat(owner.getDownloadCredits()).isEqualTo(2);
        verify(users, never()).findByEmailForUpdate(OWNER);
        verifyNoInteractions(ledger);

        when(users.findByEmailForUpdate(OWNER)).thenReturn(Optional.of(owner));
        mvc.perform(post("/api/wallet/consume").session(session.http())
                        .header(AccountSession.HEADER, session.key()).header("X-CSRF-TOKEN", csrf(session.http())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.downloadCredits").value(1));
        verify(ledger).save(any(TransactionLedger.class));
    }

    @Test
    void rejectsMissingCsrfAndSessionKeysFromAnotherTab() throws Exception {
        var first = login(OWNER);
        var second = login(OTHER_ACCOUNT);
        String token = csrf(second.http());
        mvc.perform(post("/api/wallet/consume").session(second.http()).header(AccountSession.HEADER, second.key()))
                .andExpect(status().isForbidden()).andExpect(header().string("X-CSRF-Invalid", "1"));
        mvc.perform(post("/api/wallet/consume").session(second.http())
                        .header(AccountSession.HEADER, first.key()).header("X-CSRF-TOKEN", token))
                .andExpect(status().isUnauthorized());
        verifyNoInteractions(ledger);
    }

    @Test
    void guardsTagsAndSummariesForTwoSignedInAccounts() throws Exception {
        var first = login(OWNER);
        var second = login(OTHER_ACCOUNT);
        var otherUser = users.findByEmail(OTHER_ACCOUNT);
        when(users.findByEmailForUpdate(OWNER)).thenReturn(Optional.of(owner));
        when(users.findByEmailForUpdate(OTHER_ACCOUNT)).thenReturn(otherUser);
        Tag tag = new Tag();
        tag.setId(51L);
        tag.setUser(owner);
        tag.setTagName("Docencia");
        tag.setColorCode("#123456");
        Summary summary = new Summary();
        summary.setId(71L);
        summary.setUser(owner);
        summary.setContent("<p>Resumen privado.</p>");
        when(tags.findByUserId(1L)).thenReturn(List.of(tag));
        when(summaries.findByUserIdOrderByIdAsc(1L)).thenReturn(List.of(summary));

        mvc.perform(get("/api/tags").session(first.http()).header(AccountSession.HEADER, first.key()))
                .andExpect(status().isOk()).andExpect(jsonPath("$[0].id").value(51));
        mvc.perform(get("/api/summaries").session(second.http()).header(AccountSession.HEADER, second.key()))
                .andExpect(status().isOk()).andExpect(jsonPath("$").isEmpty());
        mvc.perform(get("/api/tags").session(second.http()).header(AccountSession.HEADER, second.key()))
                .andExpect(status().isOk()).andExpect(jsonPath("$").isEmpty());
        mvc.perform(get("/api/summaries").session(first.http()).header(AccountSession.HEADER, first.key()))
                .andExpect(status().isOk()).andExpect(jsonPath("$[0].id").value(71));

        String csrf = csrf(second.http());
        for (String path : List.of("/api/tags/51", "/api/summaries/71")) {
            mvc.perform(put(path).session(second.http()).header(AccountSession.HEADER, second.key())
                            .header("X-CSRF-TOKEN", csrf).contentType("application/json").content("{}"))
                    .andExpect(status().isNotFound());
            mvc.perform(delete(path).session(second.http()).header(AccountSession.HEADER, second.key())
                            .header("X-CSRF-TOKEN", csrf))
                    .andExpect(status().isNotFound());
        }
        verify(tags, never()).delete(any());
        verify(summaries, never()).delete(any());
    }

    @Test
    void reportsDuplicateAndEmptyTagsAndRejectsAnEmptyFormattedSummary() throws Exception {
        var session = login(OWNER);
        var csrf = csrf(session.http());
        when(users.findByEmailForUpdate(OWNER)).thenReturn(Optional.of(owner));
        when(tags.existsByUserIdAndTagName(1L, "Docencia")).thenReturn(true);
        mvc.perform(post("/api/tags").session(session.http()).header(AccountSession.HEADER, session.key())
                        .header("X-CSRF-TOKEN", csrf).contentType("application/json").content("{\"name\":\" Docencia \"}"))
                .andExpect(status().isConflict()).andExpect(jsonPath("$.error").value("Ya existe una etiqueta con ese nombre."));
        mvc.perform(post("/api/tags").session(session.http()).header(AccountSession.HEADER, session.key())
                        .header("X-CSRF-TOKEN", csrf).contentType("application/json").content("{\"name\":\" \"}"))
                .andExpect(status().isBadRequest());
        mvc.perform(post("/api/summaries").session(session.http()).header(AccountSession.HEADER, session.key())
                        .header("X-CSRF-TOKEN", csrf).contentType("application/json").content("{\"content\":\"<p>&nbsp;<br></p>\"}"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.error").isString());
        verify(summaries, never()).save(any());
    }

    @Test
    void registrationValidatesNameEmailPasswordAndPolicyAcknowledgement() throws Exception {
        MockHttpSession http = new MockHttpSession();
        String csrf = csrf(http);
        String password = "a-new-test-password";
        for (Map<String, Object> invalid : List.<Map<String, Object>>of(
                Map.of("email", "new@example.test", "password", password, "fullName", "Persona", "acceptedPolicies", false),
                Map.of("email", "new@example.test", "password", password, "fullName", "   ", "acceptedPolicies", true),
                Map.of("email", "name@host", "password", password, "fullName", "Persona", "acceptedPolicies", true),
                Map.of("email", "new@example.test", "password", "x", "fullName", "Persona", "acceptedPolicies", true))) {
            mvc.perform(post("/api/auth/register").session(http).header("X-CSRF-TOKEN", csrf)
                            .contentType("application/json").content(json.writeValueAsString(invalid)))
                    .andExpect(status().isBadRequest()).andExpect(jsonPath("$.error").isString());
        }
        verify(users, never()).save(any());
    }

    @Test
    void passwordChangeRevokesThePreviousSessionOfTheSameAccount() throws Exception {
        var first = login(OWNER);
        var old = login(OWNER);
        when(users.findByEmailForUpdate(OWNER)).thenReturn(Optional.of(owner));
        String payload = json.writeValueAsString(Map.of("currentPassword", "test-password", "newPassword", "a-new-test-password"));
        String body = mvc.perform(post("/api/auth/password").session(first.http()).header(AccountSession.HEADER, first.key())
                        .header("X-CSRF-TOKEN", csrf(first.http())).contentType("application/json").content(payload))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        String key = json.readTree(body).get("sessionKey").asText();
        assertThat(key).isNotEqualTo(first.key());
        assertThat(passwords.matches("a-new-test-password", owner.getPassword())).isTrue();
        mvc.perform(get("/api/auth/me").session(old.http())).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/tags").session(old.http()).header(AccountSession.HEADER, old.key())).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/tags").session(first.http()).header(AccountSession.HEADER, key)).andExpect(status().isOk());
    }

    @Test
    void logoutInvalidatesTheServerSession() throws Exception {
        var session = login(OWNER);
        mvc.perform(post("/api/auth/logout").session(session.http())
                        .header(AccountSession.HEADER, session.key()).header("X-CSRF-TOKEN", csrf(session.http())))
                .andExpect(status().isNoContent());
        assertThat(session.http().isInvalid()).isTrue();
        mvc.perform(get("/api/auth/me")).andExpect(status().isUnauthorized());
    }

    @Test
    void oauthSuccessRedirectsToTheGeneratorWithoutACredentialInTheUrl() throws Exception {
        var request = new MockHttpServletRequest();
        var response = new MockHttpServletResponse();
        oauthSuccess.onAuthenticationSuccess(request, response,
                UsernamePasswordAuthenticationToken.authenticated(OWNER, null, List.of()));

        assertThat(response.getRedirectedUrl()).isEqualTo("/generator");
        mvc.perform(get("/api/auth/me").session((MockHttpSession) request.getSession()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.email").value(OWNER))
                .andExpect(jsonPath("$.token").doesNotExist());
    }

    private record Session(MockHttpSession http, String key) {}

    private Session login(String email) throws Exception {
        MockHttpSession http = new MockHttpSession();
        String csrf = csrf(http);
        String initialId = http.getId();
        String payload = json.writeValueAsString(Map.of("email", email, "password", "test-password"));
        String body = mvc.perform(post("/api/auth/login").session(http).header("X-CSRF-TOKEN", csrf)
                        .contentType("application/json").content(payload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").doesNotExist())
                .andReturn().getResponse().getContentAsString();
        assertThat(http.getId()).isNotEqualTo(initialId);
        return new Session(http, json.readTree(body).get("sessionKey").asText());
    }

    private String csrf(MockHttpSession http) throws Exception {
        String body = mvc.perform(get("/api/auth/csrf").session(http)).andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return json.readTree(body).get("csrf").asText();
    }

    private User account(long id, String email) {
        User user = new User();
        user.setId(id);
        user.setEmail(email);
        user.setFullName(email);
        user.setPassword(passwords.encode("test-password"));
        return user;
    }

    private byte[] image(String format, int width, int height) throws IOException {
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        ImageIO.write(new BufferedImage(width, height, BufferedImage.TYPE_INT_RGB), format, bytes);
        return bytes.toByteArray();
    }
}
