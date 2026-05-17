package com.gamified.environment.controller;

import com.gamified.environment.dto.AuthDtos;
import com.gamified.environment.entity.User;
import com.gamified.environment.repo.UserRepository;
import com.gamified.environment.security.JwtUtil;
import com.gamified.environment.service.EmailService;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/auth")
public class AuthController {

    // Dependencies for user repository, password encoding, and JWT utility
    private final UserRepository userRepository;
    private final PasswordEncoder encoder;
    private final JwtUtil jwtUtil;
    private final EmailService emailService;

    @Value("${app.email-verification.enabled:true}")
    private boolean emailVerificationEnabled;

    // Constructor for dependency injection
    public AuthController(UserRepository userRepository, PasswordEncoder encoder, JwtUtil jwtUtil, EmailService emailService) {
        this.userRepository = userRepository;
        this.encoder = encoder;
        this.jwtUtil = jwtUtil;
        this.emailService = emailService;
    }

    /**
     * Handles user registration by creating a new user account.
     * @param req The registration request containing username, password, and display name.
     * @return A ResponseEntity with a JWT token if registration is successful, or an error message if the username is taken.
     */
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody @Valid AuthDtos.Register req) {
        // Check if the email is already registered
        if (userRepository.existsByUsername(req.getEmail())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email already registered"));
        }

        // Validate the password strength
        if (!isValidPassword(req.getPassword())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Password does not meet security requirements"));
        }

        // Create a new user (email is stored as the username/login identifier)
        String verificationToken = emailVerificationEnabled ? UUID.randomUUID().toString() : null;
        User user = User.builder()
                .username(req.getEmail())
                .password(encoder.encode(req.getPassword()))
                .displayName(req.getDisplayName())
                .role(com.gamified.environment.entity.Role.USER)
                .emailVerified(!emailVerificationEnabled)
                .verificationToken(verificationToken)
                .build();

        userRepository.save(user);

        // If verification is disabled, issue JWT immediately
        if (!emailVerificationEnabled) {
            AuthDtos.TokenResponse token = new AuthDtos.TokenResponse();
            token.setToken(jwtUtil.generateToken(user.getUsername()));
            token.setRole(user.getRole().name());
            token.setUser(user.getUsername());
            return ResponseEntity.ok(token);
        }

        // Send verification email
        try {
            emailService.sendVerificationEmail(req.getEmail(), verificationToken);
        } catch (Exception e) {
            System.err.println("Failed to send verification email: " + e.getMessage());
        }

        return ResponseEntity.ok(Map.of("message", "Registration successful. Please check your email to verify your account."));
    }

    /**
     * Handles user login by validating credentials and issuing a JWT token.
     * @param req The login request containing username and password.
     * @return A ResponseEntity with a JWT token if login is successful, or an error message if credentials are invalid.
     */
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody @Valid AuthDtos.Login req) {
        // Find user by username
        Optional<User> userOptional = userRepository.findByUsername(req.getUsername());
        if (userOptional.isEmpty()) {
            return ResponseEntity.status(404).body(Map.of("error", "User not found"));
        }

        User user = userOptional.get();
        // Validate password
        if (!encoder.matches(req.getPassword(), user.getPassword())) {
            return ResponseEntity.status(401).body(Map.of("error", "Invalid credentials"));
        }

        // Block login if email is not verified
        if (!user.isEmailVerified()) {
            return ResponseEntity.status(403).body(Map.of("error", "EMAIL_NOT_VERIFIED"));
        }

        // Issue JWT token
        AuthDtos.TokenResponse token = new AuthDtos.TokenResponse();
        token.setToken(jwtUtil.generateToken(user.getUsername()));
        token.setRole(user.getRole().name());
        token.setUser(user.getUsername());

        return ResponseEntity.ok(token);
    }

    /**
     * Verifies a user's email using the token sent during registration.
     */
    @GetMapping("/verify-email")
    public ResponseEntity<?> verifyEmail(@RequestParam String token) {
        Optional<User> userOptional = userRepository.findByVerificationToken(token);
        if (userOptional.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid or expired verification token"));
        }
        User user = userOptional.get();
        if (user.isEmailVerified()) {
            return ResponseEntity.ok(Map.of("message", "Email already verified. You can log in."));
        }
        user.setEmailVerified(true);
        user.setVerificationToken(null);
        userRepository.save(user);
        return ResponseEntity.ok(Map.of("message", "Email verified successfully! You can now log in."));
    }

    /**
     * Validates the strength of a password.
     * @param password The password to validate.
     * @return True if the password meets the security requirements, false otherwise.
     */
    private boolean isValidPassword(String password) {
        // Password must be at least 8 characters long and contain a mix of letters and numbers
        return password.length() >= 8 && password.matches(".*[A-Za-z].*") && password.matches(".*[0-9].*");
    }
}
