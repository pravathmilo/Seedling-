 package com.gamified.environment.controller;

import com.gamified.environment.entity.User;
import com.gamified.environment.repo.UserRepository;
import com.gamified.environment.security.JwtUtil;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

/**
 * Debug controller for troubleshooting authentication and authorization issues.
 */
@RestController
@RequestMapping("/debug")
public class DebugController {

    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;

    public DebugController(UserRepository userRepository, JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.jwtUtil = jwtUtil;
    }

    /**
     * Check user info from JWT token
     */
    @GetMapping("/whoami")
    public ResponseEntity<?> whoAmI(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return ResponseEntity.ok(Map.of(
                    "authenticated", false,
                    "message", "No valid Authorization header"
            ));
        }

        String token = authHeader.substring(7);
        String username = jwtUtil.getUsername(token);
        
        Optional<User> userOpt = userRepository.findByUsername(username);
        
        if (userOpt.isEmpty()) {
            return ResponseEntity.ok(Map.of(
                    "authenticated", false,
                    "username", username,
                    "message", "User not found in database"
            ));
        }

        User user = userOpt.get();
        return ResponseEntity.ok(Map.of(
                "authenticated", true,
                "username", user.getUsername(),
                "role", user.getRole().name(),
                "displayName", user.getDisplayName(),
                "xp", user.getXp(),
                "level", user.getLevel()
        ));
    }

    /**
     * List all users in database (for debugging)
     */
    @GetMapping("/users")
    public ResponseEntity<?> listAllUsers() {
        return ResponseEntity.ok(Map.of(
                "users", userRepository.findAll()
        ));
    }
}
