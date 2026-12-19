package com.smartspend.service;

import com.smartspend.dto.request.ForgotPasswordRequest;
import com.smartspend.dto.request.LoginRequest;
import com.smartspend.dto.request.RegisterRequest;
import com.smartspend.dto.request.ResetPasswordRequest;
import com.smartspend.dto.response.AuthResponse;
import com.smartspend.dto.response.MessageResponse;
import com.smartspend.dto.response.UserResponse;
import com.smartspend.entity.Currency;
import com.smartspend.entity.PasswordResetToken;
import com.smartspend.entity.User;
import com.smartspend.exception.BadRequestException;
import com.smartspend.exception.DuplicateResourceException;
import com.smartspend.exception.UnauthorizedException;
import com.smartspend.repository.PasswordResetTokenRepository;
import com.smartspend.repository.UserRepository;
import com.smartspend.security.JwtTokenProvider;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.HexFormat;

@Service
public class AuthService {

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();
    private static final long RESET_EXPIRY_MINUTES = 15;

    private final UserRepository userRepository;
    private final PasswordResetTokenRepository resetTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;
    private final UserService userService;
    private final PasswordResetDispatcher passwordResetDispatcher;

    public AuthService(
        UserRepository userRepository,
        PasswordResetTokenRepository resetTokenRepository,
        PasswordEncoder passwordEncoder,
        AuthenticationManager authenticationManager,
        JwtTokenProvider jwtTokenProvider,
        UserService userService,
        PasswordResetDispatcher passwordResetDispatcher
    ) {
        this.userRepository = userRepository;
        this.resetTokenRepository = resetTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtTokenProvider = jwtTokenProvider;
        this.userService = userService;
        this.passwordResetDispatcher = passwordResetDispatcher;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String fullName = request.fullName().trim();
        if (fullName.length() < 2 || fullName.length() > 100) {
            throw new BadRequestException("Full name must be between 2 and 100 characters");
        }

        String email = request.email().trim().toLowerCase();
        if (email.length() > 150) {
            throw new BadRequestException("Email must not exceed 150 characters");
        }

        if (request.password().getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new BadRequestException("Password must not exceed 72 bytes");
        }

        if (userRepository.existsByEmail(email)) {
            throw new DuplicateResourceException("An account with this email already exists");
        }

        User user = new User();
        user.setFullName(fullName);
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setCurrency(Currency.INR);
        user.setThemePreference("light");

        User saved = userRepository.save(user);
        String token = jwtTokenProvider.generateToken(saved.getEmail());
        return AuthResponse.of(token, jwtTokenProvider.getExpirationMs(), UserResponse.from(saved));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String email = request.email().trim().toLowerCase();
        try {
            authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, request.password())
            );
        } catch (AuthenticationException ex) {
            throw new UnauthorizedException("Invalid email or password");
        }

        User user = userService.findEntityByEmail(email);
        String token = jwtTokenProvider.generateToken(user.getEmail());
        return AuthResponse.of(token, jwtTokenProvider.getExpirationMs(), UserResponse.from(user));
    }

    @Transactional(readOnly = true)
    public UserResponse getCurrentUser() {
        return UserResponse.from(userService.getCurrentUser());
    }

    @Transactional
    public MessageResponse forgotPassword(ForgotPasswordRequest request) {
        String email = request.email().trim().toLowerCase();
        userRepository.findByEmail(email).ifPresent(user -> {
            resetTokenRepository.deleteByUserId(user.getId());

            byte[] randomBytes = new byte[32];
            SECURE_RANDOM.nextBytes(randomBytes);
            String rawToken = Base64.getUrlEncoder().withoutPadding().encodeToString(randomBytes);

            PasswordResetToken resetToken = new PasswordResetToken();
            resetToken.setUser(user);
            resetToken.setTokenHash(sha256Hex(rawToken));
            resetToken.setExpiresAt(Instant.now().plus(RESET_EXPIRY_MINUTES, ChronoUnit.MINUTES));
            resetToken.setUsed(false);
            resetTokenRepository.save(resetToken);

            passwordResetDispatcher.dispatchResetToken(user.getEmail(), rawToken);
        });

        if (!passwordResetDispatcher.isSmtpConfigured()) {
            return new MessageResponse(
                "Password reset request recorded. Email delivery is unavailable because SMTP is not configured."
            );
        }
        return new MessageResponse(
            "If an account exists for that email, password reset instructions have been sent."
        );
    }

    @Transactional
    public MessageResponse resetPassword(ResetPasswordRequest request) {
        String hash = sha256Hex(request.token().trim());
        PasswordResetToken resetToken = resetTokenRepository.findByTokenHash(hash)
            .orElseThrow(() -> new BadRequestException("Invalid or expired password reset token"));

        if (resetToken.isUsed() || resetToken.getExpiresAt().isBefore(Instant.now())) {
            throw new BadRequestException("Invalid or expired password reset token");
        }

        User user = resetToken.getUser();
        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);

        resetToken.setUsed(true);
        resetTokenRepository.save(resetToken);

        return new MessageResponse("Password has been reset successfully.");
    }

    private String sha256Hex(String input) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(input.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-256 unavailable", ex);
        }
    }
}
