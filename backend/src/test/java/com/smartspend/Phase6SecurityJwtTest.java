package com.smartspend;

import com.smartspend.entity.User;
import com.smartspend.repository.UserRepository;
import com.smartspend.service.PasswordResetDispatcher;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.Date;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("local")
@Transactional
class Phase6SecurityJwtTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private PasswordResetDispatcher passwordResetDispatcher;

    @Value("${app.jwt.secret}")
    private String jwtSecret;

    @Test
    void registersLogsInFetchesMeAndRejectsInvalidOrDuplicateCredentials() throws Exception {
        String regJson = """
            {
              "fullName": "Priya Patel",
              "email": "priya@example.com",
              "password": "StrongPassword123"
            }
            """;

        MvcResult regRes = mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(regJson))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.token").isNotEmpty())
            .andExpect(jsonPath("$.tokenType").value("Bearer"))
            .andExpect(jsonPath("$.user.email").value("priya@example.com"))
            .andExpect(jsonPath("$.user.passwordHash").doesNotExist())
            .andReturn();

        String regBody = regRes.getResponse().getContentAsString();
        assertFalse(regBody.contains("StrongPassword123"));
        assertFalse(regBody.contains("passwordHash"));

        User stored = userRepository.findByEmail("priya@example.com").orElseThrow();
        assertNotEquals("StrongPassword123", stored.getPasswordHash());
        assertTrue(passwordEncoder.matches("StrongPassword123", stored.getPasswordHash()));

        // Duplicate email -> 409 Conflict
        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(regJson))
            .andExpect(status().isConflict());

        // Login with valid credentials -> 200 OK
        MvcResult loginRes = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"email":"priya@example.com","password":"StrongPassword123"}
                    """))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.token").isNotEmpty())
            .andExpect(jsonPath("$.user.fullName").value("Priya Patel"))
            .andReturn();

        String jwt = objectMapper.readTree(loginRes.getResponse().getContentAsString())
            .get("token").asString();

        // /api/auth/me protected without token -> 401
        mockMvc.perform(get("/api/auth/me"))
            .andExpect(status().isUnauthorized());

        // /api/auth/me with valid JWT -> 200
        mockMvc.perform(get("/api/auth/me")
                .header("Authorization", "Bearer " + jwt))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.email").value("priya@example.com"));

        // Login with wrong password -> 401
        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"email":"priya@example.com","password":"WrongPassword"}
                    """))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void rejectsExpiredAndTamperedJwtTokens() throws Exception {
        String expiredJwt = Jwts.builder()
            .subject("nobody@example.com")
            .issuedAt(new Date(System.currentTimeMillis() - 120_000))
            .expiration(new Date(System.currentTimeMillis() - 60_000))
            .signWith(Keys.hmacShaKeyFor(jwtSecret.getBytes(StandardCharsets.UTF_8)))
            .compact();

        mockMvc.perform(get("/api/transactions")
                .header("Authorization", "Bearer " + expiredJwt))
            .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/transactions")
                .header("Authorization", "Bearer invalid.jwt.token"))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void profileUpdateChangePasswordAndForgotPasswordResetWorkEndToEnd() throws Exception {
        MvcResult reg = mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"fullName":"Rohan Verma","email":"rohan@example.com","password":"OldPass123"}
                    """))
            .andExpect(status().isCreated())
            .andReturn();

        String jwt = objectMapper.readTree(reg.getResponse().getContentAsString()).get("token").asString();

        // Update profile
        mockMvc.perform(put("/api/users/profile")
                .header("Authorization", "Bearer " + jwt)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"fullName":"Rohan K. Verma","currency":"USD","themePreference":"dark"}
                    """))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.fullName").value("Rohan K. Verma"))
            .andExpect(jsonPath("$.currency").value("USD"))
            .andExpect(jsonPath("$.themePreference").value("dark"));

        // Change password with wrong current password -> 400
        mockMvc.perform(put("/api/users/change-password")
                .header("Authorization", "Bearer " + jwt)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"currentPassword":"WrongOld","newPassword":"NewPass123"}
                    """))
            .andExpect(status().isBadRequest());

        // Change password with correct current password -> 200
        mockMvc.perform(put("/api/users/change-password")
                .header("Authorization", "Bearer " + jwt)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"currentPassword":"OldPass123","newPassword":"NewPass123"}
                    """))
            .andExpect(status().isOk());

        // Old password rejected, new password accepted
        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"email":"rohan@example.com","password":"OldPass123"}
                    """))
            .andExpect(status().isUnauthorized());

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"email":"rohan@example.com","password":"NewPass123"}
                    """))
            .andExpect(status().isOk());

        // Forgot password flow
        mockMvc.perform(post("/api/auth/forgot-password")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"email":"rohan@example.com"}
                    """))
            .andExpect(status().isOk());

        ArgumentCaptor<String> tokenCaptor = ArgumentCaptor.forClass(String.class);
        verify(passwordResetDispatcher).dispatchResetToken(eq("rohan@example.com"), tokenCaptor.capture());
        String rawResetToken = tokenCaptor.getValue();
        assertNotNull(rawResetToken);

        // Reset password with captured token
        mockMvc.perform(post("/api/auth/reset-password")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"token":"%s","newPassword":"ResetPass999"}
                    """.formatted(rawResetToken)))
            .andExpect(status().isOk());

        // Single-use token cannot be reused
        mockMvc.perform(post("/api/auth/reset-password")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"token":"%s","newPassword":"AnotherPass999"}
                    """.formatted(rawResetToken)))
            .andExpect(status().isBadRequest());

        // Login with reset password succeeds
        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"email":"rohan@example.com","password":"ResetPass999"}
                    """))
            .andExpect(status().isOk());
    }

    @Test
    void enforcesCrossUserIsolationWithRealJwtTokens() throws Exception {
        MvcResult resA = mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"fullName":"User A","email":"usera@example.com","password":"PasswordA1"}
                    """))
            .andExpect(status().isCreated())
            .andReturn();
        String jwtA = objectMapper.readTree(resA.getResponse().getContentAsString()).get("token").asString();

        MvcResult resB = mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"fullName":"User B","email":"userb@example.com","password":"PasswordB1"}
                    """))
            .andExpect(status().isCreated())
            .andReturn();
        String jwtB = objectMapper.readTree(resB.getResponse().getContentAsString()).get("token").asString();

        MvcResult txRes = mockMvc.perform(post("/api/transactions")
                .header("Authorization", "Bearer " + jwtA)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"title":"User A Secret","amount":900,"category":"Shopping","type":"EXPENSE","transactionDate":"%s"}
                    """.formatted(LocalDate.now())))
            .andExpect(status().isCreated())
            .andReturn();
        JsonNode txNode = objectMapper.readTree(txRes.getResponse().getContentAsString());
        Long txId = txNode.get("id").asLong();

        // User B cannot view or delete User A's transaction
        mockMvc.perform(get("/api/transactions/{id}", txId)
                .header("Authorization", "Bearer " + jwtB))
            .andExpect(status().isNotFound());

        mockMvc.perform(delete("/api/transactions/{id}", txId)
                .header("Authorization", "Bearer " + jwtB))
            .andExpect(status().isNotFound());
    }

    @Test
    void rejectsTrimmedShortNameAndInvalidRegistrationInputsWithout500() throws Exception {
        // Trimmed fullName < 2 chars previously bypassed DTO @Size(min=2) and triggered JPA ConstraintViolation 500
        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"fullName":" A ","email":"trimmed@example.com","password":"Password123"}
                    """))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.status").value(400));

        // Invalid email -> 400 Validation Error
        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"fullName":"Valid Name","email":"not-an-email","password":"Password123"}
                    """))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.fieldErrors.email").exists());

        // Password > 72 chars -> 400 Validation Error (matches BCrypt 72-byte bound)
        String longPass = "a".repeat(75);
        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"fullName":"Valid Name","email":"longpass@example.com","password":"%s"}
                    """.formatted(longPass)))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.fieldErrors.password").exists());
    }
}
