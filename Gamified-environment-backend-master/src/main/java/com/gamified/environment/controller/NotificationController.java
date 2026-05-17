package com.gamified.environment.controller;

import com.gamified.environment.entity.Notification;
import com.gamified.environment.repo.NotificationRepository;
import com.gamified.environment.security.JwtUtil;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Exposes endpoints for user notifications (e.g. badge earned, module completed).
 * Part of Algorithm 9B — Badge Assignment notification step.
 */
@RestController
@RequestMapping("/notifications")
public class NotificationController {

    private final NotificationRepository notificationRepository;
    private final JwtUtil jwtUtil;

    public NotificationController(NotificationRepository notificationRepository, JwtUtil jwtUtil) {
        this.notificationRepository = notificationRepository;
        this.jwtUtil = jwtUtil;
    }

    /** Get all notifications for the authenticated user (newest first). */
    @GetMapping
    @org.springframework.security.access.prepost.PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<Notification>> getAll(
            @RequestHeader("Authorization") String authHeader) {

        String username = extractUsername(authHeader);
        return ResponseEntity.ok(
                notificationRepository.findByUsernameOrderByCreatedAtDesc(username));
    }

    /** Get only unread notifications. */
    @GetMapping("/unread")
    @org.springframework.security.access.prepost.PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<Notification>> getUnread(
            @RequestHeader("Authorization") String authHeader) {

        String username = extractUsername(authHeader);
        return ResponseEntity.ok(
                notificationRepository.findByUsernameAndReadFalse(username));
    }

    /** Mark a notification as read. */
    @PatchMapping("/{id}/read")
    @org.springframework.security.access.prepost.PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> markRead(
            @PathVariable Long id,
            @RequestHeader("Authorization") String authHeader) {

        String username = extractUsername(authHeader);
        return notificationRepository.findById(id)
                .filter(n -> n.getUsername().equals(username))
                .map(n -> {
                    n.setRead(true);
                    notificationRepository.save(n);
                    return ResponseEntity.ok("Marked as read");
                })
                .orElse(ResponseEntity.notFound().build());
    }

    private String extractUsername(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer "))
            throw new RuntimeException("Invalid Authorization header");
        return jwtUtil.getUsername(authHeader.substring(7));
    }
}
