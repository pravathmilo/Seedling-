package com.gamified.environment.controller;

import com.gamified.environment.entity.EnvironmentalChallenge;
import com.gamified.environment.entity.UserChallengeSubmission;
import com.gamified.environment.repo.EnvironmentalChallengeRepository;
import com.gamified.environment.repo.UserChallengeSubmissionRepository;
import com.gamified.environment.security.JwtUtil;
import com.gamified.environment.service.GamificationService;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Locale;

/**
 * Controller for managing environmental challenges and user submissions.
 * Provides endpoints for CRUD operations on challenges and submission handling.
 */
@RestController
@RequestMapping("/challenges")
public class ChallengeController {

    private static final Logger log = LoggerFactory.getLogger(ChallengeController.class);

    public static class SubmissionDetailsResponse {
        private Long id;
        private Long challengeId;
        private String challengeTitle;
        private long timestamp;
        private String fileName;
        private String status;
        private String username;

        public SubmissionDetailsResponse(Long id, Long challengeId, String challengeTitle,
                long timestamp, String fileName, String status, String username) {
            this.id = id;
            this.challengeId = challengeId;
            this.challengeTitle = challengeTitle;
            this.timestamp = timestamp;
            this.fileName = fileName;
            this.status = status;
            this.username = username;
        }

        public Long getId() { return id; }
        public Long getChallengeId() { return challengeId; }
        public String getChallengeTitle() { return challengeTitle; }
        public long getTimestamp() { return timestamp; }
        public String getFileName() { return fileName; }
        public String getStatus() { return status; }
        public String getUsername() { return username; }
    }

    private final EnvironmentalChallengeRepository challengeRepo;
    private final UserChallengeSubmissionRepository submissionRepo;
    private final GamificationService gamificationService;
    private final JwtUtil jwtUtil;

    private static final String UPLOAD_DIR = "uploads/";

    /**
     * Constructor for dependency injection and initialization.
     * Ensures the upload directory exists.
     */
    public ChallengeController(EnvironmentalChallengeRepository challengeRepo,
                                UserChallengeSubmissionRepository submissionRepo,
                                GamificationService gamificationService,
                                JwtUtil jwtUtil) {
        this.challengeRepo = challengeRepo;
        this.submissionRepo = submissionRepo;
        this.gamificationService = gamificationService;
        this.jwtUtil = jwtUtil;

        // Ensure the upload directory exists
        File dir = new File(UPLOAD_DIR);
        if (!dir.exists()) {
            dir.mkdirs();
        }
    }

    /**
     * Get all challenges.
     * @return A list of all challenges.
     */
    @GetMapping
    public ResponseEntity<?> getAllChallenges() {
        return ResponseEntity.ok(challengeRepo.findAll());
    }

    /**
     * Get a single challenge by its ID.
     * @param id The ID of the challenge.
     * @return The challenge if found, or an error message if not found.
     */
    @GetMapping("/{id}")
    public ResponseEntity<?> getChallengeById(@PathVariable Long id) {
        return challengeRepo.findById(id)
                .map(challenge -> ResponseEntity.ok((Object) challenge))
                .orElseGet(() -> ResponseEntity.badRequest().body("Challenge not found"));
    }

    @GetMapping("/submissions/me")
    @org.springframework.security.access.prepost.PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<Long>> getMySubmittedChallengeIds(
            @RequestHeader("Authorization") String authHeader) {

        String username = extractUsername(authHeader);

        List<Long> challengeIds = submissionRepo.findByUsername(username)
                .stream()
                .map(UserChallengeSubmission::getChallengeId)
                .toList();

        return ResponseEntity.ok(challengeIds);
    }

    @GetMapping("/submissions/me/details")
    @org.springframework.security.access.prepost.PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<SubmissionDetailsResponse>> getMySubmissionDetails(
            @RequestHeader("Authorization") String authHeader) {

        String username = extractUsername(authHeader);

        List<SubmissionDetailsResponse> submissions = submissionRepo.findByUsername(username)
                .stream()
                .map(submission -> {
                    String fileName = submission.getFileName() != null
                            ? submission.getFileName()
                            : Paths.get(submission.getImagePath()).getFileName().toString();
                    String title = challengeRepo.findById(submission.getChallengeId())
                            .map(c -> c.getTitle()).orElse("Unknown");
                    return new SubmissionDetailsResponse(
                            submission.getId(),
                            submission.getChallengeId(),
                            title,
                            submission.getTimestamp(),
                            fileName,
                            submission.getStatus().name(),
                            submission.getUsername()
                    );
                })
                .toList();

        return ResponseEntity.ok(submissions);
    }

    @GetMapping("/submissions/all")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ADMIN','EDUCATOR','COMMUNITY_PARTNER')")
    public ResponseEntity<List<SubmissionDetailsResponse>> getAllSubmissions() {
        List<SubmissionDetailsResponse> submissions = submissionRepo.findAll()
                .stream()
                .map(submission -> {
                    String fileName = submission.getFileName() != null
                            ? submission.getFileName()
                            : Paths.get(submission.getImagePath()).getFileName().toString();
                    String title = challengeRepo.findById(submission.getChallengeId())
                            .map(c -> c.getTitle()).orElse("Unknown");
                    return new SubmissionDetailsResponse(
                            submission.getId(),
                            submission.getChallengeId(),
                            title,
                            submission.getTimestamp(),
                            fileName,
                            submission.getStatus().name(),
                            submission.getUsername()
                    );
                })
                .toList();
        return ResponseEntity.ok(submissions);
    }

    @PatchMapping("/submissions/{id}/review")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ADMIN','EDUCATOR','COMMUNITY_PARTNER')")
    public ResponseEntity<?> reviewSubmission(
            @PathVariable Long id,
            @RequestBody java.util.Map<String, String> body) {

        UserChallengeSubmission submission = submissionRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Submission not found"));

        String decision = body.getOrDefault("status", "").toUpperCase();
        if (!decision.equals("APPROVED") && !decision.equals("REJECTED")) {
            return ResponseEntity.badRequest().body("Status must be APPROVED or REJECTED");
        }

        submission.setStatus(UserChallengeSubmission.SubmissionStatus.valueOf(decision));
        submissionRepo.save(submission);

        if (decision.equals("APPROVED")) {
            EnvironmentalChallenge challenge = challengeRepo.findById(submission.getChallengeId())
                    .orElseThrow(() -> new RuntimeException("Challenge not found"));
            try {
                // Algorithm 1 — Eco-Impact Score: S = B × W
                long ecoScore = gamificationService.computeEcoScore(
                        challenge.getXpReward(), challenge.getWeightFactor());
                gamificationService.awardXp(submission.getUsername(), ecoScore, "CHALLENGE");
            } catch (RuntimeException e) {
                log.error("XP award failed on approval for {}", submission.getUsername(), e);
            }
        }

        return ResponseEntity.ok("Submission " + decision.toLowerCase());
    }

    /**
     * Algorithm 4 — Adaptive Feedback: recommend challenges based on user performance.
     *
     * Rules:
     * - If user has ≥ 5 completed challenges → recommend HARD difficulty.
     * - If user has ≥ 2 completed challenges → recommend MEDIUM difficulty.
     * - Otherwise → recommend EASY difficulty.
     * Priority: challenges the user has not yet submitted.
     */
    @GetMapping("/recommended")
    @org.springframework.security.access.prepost.PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> getRecommended(
            @RequestHeader("Authorization") String authHeader) {

        String username = extractUsername(authHeader);

        List<Long> submittedIds = submissionRepo.findByUsername(username)
                .stream()
                .map(UserChallengeSubmission::getChallengeId)
                .toList();

        long completedCount = submissionRepo.findByUsername(username)
                .stream()
                .filter(s -> s.getStatus() == UserChallengeSubmission.SubmissionStatus.APPROVED)
                .count();

        // Determine target difficulty from performance (Algorithm 4)
        String targetDifficulty;
        if (completedCount >= 5) {
            targetDifficulty = "HARD";
        } else if (completedCount >= 2) {
            targetDifficulty = "MEDIUM";
        } else {
            targetDifficulty = "EASY";
        }

        final String difficulty = targetDifficulty;
        List<EnvironmentalChallenge> recommended = challengeRepo.findAll()
                .stream()
                .filter(c -> !submittedIds.contains(c.getId()))
                .filter(c -> difficulty.equalsIgnoreCase(c.getDifficulty()))
                .limit(5)
                .toList();

        // Fallback: if none match the target difficulty, return any unsubmitted ones
        if (recommended.isEmpty()) {
            recommended = challengeRepo.findAll()
                    .stream()
                    .filter(c -> !submittedIds.contains(c.getId()))
                    .limit(5)
                    .toList();
        }

        return ResponseEntity.ok(recommended);
    }

    /**
     * Create a new challenge.
     * Only accessible to users with roles ADMIN or COMMUNITY_PARTNER.
     * @param challenge The challenge details to create.
     * @return The created challenge.
     */
    @PostMapping
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ADMIN', 'COMMUNITY_PARTNER')")
    public ResponseEntity<?> createChallenge(@RequestBody EnvironmentalChallenge challenge) {
        ResponseEntity<String> validationError = validateChallengeInput(challenge);
        if (validationError != null) {
            return validationError;
        }

        challenge.setWeightFactor(calculateWeightFactor(challenge));
        return ResponseEntity.ok(challengeRepo.save(challenge));
    }

    /**
     * Update an existing challenge.
     * Only accessible to users with roles ADMIN or COMMUNITY_PARTNER.
     * @param id The ID of the challenge to update.
     * @param challenge The updated challenge details.
     * @return The updated challenge, or a 404 error if the challenge is not found.
     */
    @PutMapping("/{id}")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ADMIN', 'COMMUNITY_PARTNER')")
    public ResponseEntity<?> updateChallenge(@PathVariable Long id, @RequestBody EnvironmentalChallenge challenge) {
        ResponseEntity<String> validationError = validateChallengeInput(challenge);
        if (validationError != null) {
            return validationError;
        }

        return challengeRepo.findById(id)
                .map(existing -> {
                    challenge.setId(id); // Ensure the ID remains the same
                    challenge.setWeightFactor(calculateWeightFactor(challenge));
                    return ResponseEntity.ok(challengeRepo.save(challenge));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * Delete a challenge by its ID.
         * Only accessible to users with roles ADMIN or COMMUNITY_PARTNER.
     * @param id The ID of the challenge to delete.
     * @return A success message if deleted, or a 404 error if the challenge is not found.
     */
    @DeleteMapping("/{id}")
        @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ADMIN', 'COMMUNITY_PARTNER')")
    public ResponseEntity<?> deleteChallenge(@PathVariable Long id) {
        if (!challengeRepo.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        challengeRepo.deleteById(id);
        return ResponseEntity.ok("Challenge deleted");
    }

    /**
     * Submit a challenge by uploading a file.
     * Only accessible to users with the USER role (students).
     * @param challengeId The ID of the challenge being submitted.
     * @param file The file submitted as proof of challenge completion.
     * @param authHeader The Authorization header containing the JWT token.
     * @return A success message if the submission is successful, or an error message otherwise.
     */
    @PostMapping("/{challengeId}/submit")
    @org.springframework.security.access.prepost.PreAuthorize("hasRole('USER')")
    public ResponseEntity<?> submitChallenge(
            @PathVariable Long challengeId,
            @RequestParam("file") MultipartFile file,
            @RequestHeader("Authorization") String authHeader) {

        // Extract the username from the Authorization header
        String username = extractUsername(authHeader);

        // Find the challenge by ID
        EnvironmentalChallenge challenge = challengeRepo.findById(challengeId)
                .orElseThrow(() -> new RuntimeException("Challenge not found"));

        // Check if the user has already submitted this challenge
        if (submissionRepo.findByUsernameAndChallengeId(username, challengeId).isPresent()) {
            return ResponseEntity.badRequest().body("You already completed this challenge.");
        }

        // Check if the file is empty
        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body("No file uploaded");
        }

        try {
            // Clean the file name and prepare the upload path
            String fileName = StringUtils.cleanPath(file.getOriginalFilename());
            Path uploadPath = Paths.get(UPLOAD_DIR);

            // Ensure the upload directory exists
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            // Save the uploaded file with a unique name
            Path filePath = uploadPath.resolve(System.currentTimeMillis() + "_" + fileName);
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            // Create a new submission record (XP deferred until educator approves)
            UserChallengeSubmission submission = UserChallengeSubmission.builder()
                    .username(username)
                    .challengeId(challengeId)
                    .imagePath(filePath.toString())
                    .fileName(StringUtils.cleanPath(file.getOriginalFilename()))
                    .timestamp(System.currentTimeMillis())
                    .status(UserChallengeSubmission.SubmissionStatus.PENDING)
                    .build();

            submissionRepo.save(submission);

            return ResponseEntity.ok("Challenge submitted successfully! Awaiting educator review.");

        } catch (IOException e) {
            // Handle file upload errors
            return ResponseEntity.status(500).body("File upload failed: " + e.getMessage());
        }
    }

    /**
     * Extracts the username from the Authorization header.
     * @param authHeader The Authorization header containing the JWT token.
     * @return The username extracted from the token.
     * @throws RuntimeException if the Authorization header is invalid.
     */
    private String extractUsername(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new RuntimeException("Invalid Authorization header");
        }

        String token = authHeader.substring(7); // Remove "Bearer " prefix
        return jwtUtil.getUsername(token); // Extract username from the token
    }

    private ResponseEntity<String> validateChallengeInput(EnvironmentalChallenge challenge) {
        if (challenge == null) {
            return ResponseEntity.badRequest().body("Challenge payload is required");
        }

        if (challenge.getXpReward() == null || challenge.getXpReward() <= 0) {
            return ResponseEntity.badRequest().body("xpReward must be greater than 0");
        }

        if (!StringUtils.hasText(challenge.getDifficulty())) {
            return ResponseEntity.badRequest().body("difficulty is required");
        }

        return null;
    }

    private double calculateWeightFactor(EnvironmentalChallenge challenge) {
        String difficulty = challenge.getDifficulty().trim().toUpperCase(Locale.ROOT);

        double difficultyFactor = switch (difficulty) {
            case "HARD" -> 1.4;
            case "MEDIUM" -> 1.2;
            case "EASY" -> 1.0;
            default -> 1.0;
        };

        int xpReward = challenge.getXpReward();
        double xpFactor;
        if (xpReward >= 200) {
            xpFactor = 1.2;
        } else if (xpReward >= 100) {
            xpFactor = 1.1;
        } else {
            xpFactor = 1.0;
        }

        double rawWeight = difficultyFactor * xpFactor;
        return Math.round(rawWeight * 100.0) / 100.0;
    }

    /**
     * Preview a submission image (for educators/admins to review before approval).
     * Only accessible to users with roles ADMIN, EDUCATOR, or COMMUNITY_PARTNER.
     * @param submissionId The ID of the submission.
     * @return The image file bytes.
     */
    @GetMapping("/submissions/{submissionId}/image")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ADMIN','EDUCATOR','COMMUNITY_PARTNER')")
    public ResponseEntity<?> getSubmissionImage(@PathVariable Long submissionId) {

        UserChallengeSubmission submission = submissionRepo.findById(submissionId)
                .orElseThrow(() -> new RuntimeException("Submission not found"));

        if (submission.getImagePath() == null || submission.getImagePath().isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        try {
            Path imagePath = Paths.get(submission.getImagePath());

            if (!Files.exists(imagePath)) {
                return ResponseEntity.notFound().build();
            }

            byte[] imageData = Files.readAllBytes(imagePath);

            // Determine content type based on file extension
            String contentType = "application/octet-stream";
            String fileName = imagePath.getFileName().toString().toLowerCase();
            if (fileName.endsWith(".png")) {
                contentType = "image/png";
            } else if (fileName.endsWith(".jpg") || fileName.endsWith(".jpeg")) {
                contentType = "image/jpeg";
            } else if (fileName.endsWith(".gif")) {
                contentType = "image/gif";
            } else if (fileName.endsWith(".webp")) {
                contentType = "image/webp";
            } else if (fileName.endsWith(".pdf")) {
                contentType = "application/pdf";
            }

            return ResponseEntity.ok()
                    .header("Content-Type", contentType)
                    .header("Content-Length", String.valueOf(imageData.length))
                    .body(imageData);

        } catch (IOException e) {
            log.error("Image preview failed for submission {}", submissionId, e);
            return ResponseEntity.status(500).body("Image preview failed: " + e.getMessage());
        }
    }
}
