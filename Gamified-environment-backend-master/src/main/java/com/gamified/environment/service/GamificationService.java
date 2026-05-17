package com.gamified.environment.service;

import com.gamified.environment.entity.Badge;
import com.gamified.environment.entity.Notification;
import com.gamified.environment.entity.User;
import com.gamified.environment.entity.XpTransaction;
import com.gamified.environment.repo.BadgeRepository;
import com.gamified.environment.repo.NotificationRepository;
import com.gamified.environment.repo.UserRepository;
import com.gamified.environment.repo.XpTransactionRepository;

import jakarta.transaction.Transactional;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.util.concurrent.TimeUnit;

@Service
public class GamificationService {

    private final UserRepository userRepository;
    private final BadgeRepository badgeRepository;
    private final StringRedisTemplate redis;
    private final XpTransactionRepository xpTransactionRepository;
    private final NotificationRepository notificationRepository;

    private static final String LEADERBOARD_KEY = "xp_leaderboard";
    /** Redis TTL for the leaderboard ZSet — 5 minutes (Algorithm 8) */
    private static final long LEADERBOARD_TTL_SECONDS = 300;

    public GamificationService(UserRepository userRepository,
                               BadgeRepository badgeRepository,
                               StringRedisTemplate redis,
                               XpTransactionRepository xpTransactionRepository,
                               NotificationRepository notificationRepository) {
        this.userRepository = userRepository;
        this.badgeRepository = badgeRepository;
        this.redis = redis;
        this.xpTransactionRepository = xpTransactionRepository;
        this.notificationRepository = notificationRepository;
    }

    // ================================================================
    // Algorithm 1 — Eco-Impact Score: S = B × W
    // ================================================================
    /**
     * Compute the final Eco-Impact Score from a base score and a weight factor.
     *
     * @param baseScore   B — base XP value (e.g. challenge.xpReward)
     * @param weightFactor W — environmental priority weight (e.g. challenge.weightFactor)
     * @return S — final XP to award
     */
    public long computeEcoScore(int baseScore, double weightFactor) {
        return Math.round(baseScore * weightFactor);
    }

    // ================================================================
    // Algorithm 9A — XP Award: fetch → add (with streak) → level → badges → leaderboard
    // ================================================================
    @Transactional
    public void awardXp(String username, long xpEarned) {
        awardXp(username, xpEarned, "GENERAL");
    }

    @Transactional
    public void awardXp(String username, long xpEarned, String source) {

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Algorithm 3 — Streak-Based Reward Multiplier: M = 1 + floor(d/7) × 0.1
        double multiplier = 1.0 + Math.floor(user.getStreak() / 7.0) * 0.1;
        long effectiveXp = Math.round(xpEarned * multiplier);

        long newXp = user.getXp() + effectiveXp;
        user.setXp(newXp);

        // Algorithm 2 — XP to Level: L = floor(sqrt(XP/100)) + 1
        int newLevel = computeLevel(newXp);
        user.setLevel(newLevel);

        // Algorithm 9B — Badge Assignment
        checkAndAwardBadges(user, newXp);

        userRepository.save(user);

        // Log XP transaction for time-based leaderboards (Algorithm 7)
        xpTransactionRepository.save(
                XpTransaction.builder()
                        .username(username)
                        .xpAwarded(effectiveXp)
                        .source(source)
                        .build()
        );

        // Algorithm 8 — Update Redis leaderboard with TTL (best-effort; skip if Redis is down)
        try {
            redis.opsForZSet().add(LEADERBOARD_KEY, username, newXp);
            redis.expire(LEADERBOARD_KEY, LEADERBOARD_TTL_SECONDS, TimeUnit.SECONDS);
        } catch (Exception ignored) { /* Redis unavailable — DB is the source of truth */ }
    }

    // ================================================================
    // Algorithm 9B — Badge Assignment: check → assign if new → notify
    // ================================================================
    private void checkAndAwardBadges(User user, long newXp) {
        if (newXp >= 100) {
            giveBadge(user, "ECO_STARTER", "Eco Starter", "Awarded for reaching 100 XP", "BRONZE");
        }
        if (newXp >= 500) {
            giveBadge(user, "GREEN_CHAMPION", "Green Champion", "Awarded for reaching 500 XP", "SILVER");
        }
        if (newXp >= 1000) {
            giveBadge(user, "ECO_WARRIOR", "Eco Warrior", "Awarded for reaching 1000 XP", "GOLD");
        }
        if (newXp >= 5000) {
            giveBadge(user, "PLANET_GUARDIAN", "Planet Guardian", "Awarded for reaching 5000 XP", "DIAMOND");
        }

        // Additional level milestones for long-term progression
        int level = computeLevel(newXp);
        if (level >= 10) {
            giveBadge(user, "LEVEL_10_EXPLORER", "Level 10 Explorer", "Awarded for reaching level 10", "BRONZE");
        }
        if (level >= 25) {
            giveBadge(user, "LEVEL_25_SUSTAINER", "Level 25 Sustainer", "Awarded for reaching level 25", "SILVER");
        }
        if (level >= 50) {
            giveBadge(user, "LEVEL_50_DEFENDER", "Level 50 Defender", "Awarded for reaching level 50", "GOLD");
        }
        if (level >= 75) {
            giveBadge(user, "LEVEL_75_CHAMPION", "Level 75 Champion", "Awarded for reaching level 75", "DIAMOND");
        }
        if (level >= 90) {
            giveBadge(user, "LEVEL_90_LEGEND", "Level 90 Legend", "Awarded for reaching level 90", "DIAMOND");
        }
    }

    private void giveBadge(User user, String code, String title, String description, String tier) {

        Badge badge = badgeRepository.findByCode(code)
                .orElseGet(() -> badgeRepository.save(
                        Badge.builder()
                                .code(code)
                                .name(title)
                                .title(title)
                                .description(description)
                                .tier(tier)
                                .build()
                ));

        // Keep existing badge metadata healthy if old rows were partially populated.
        boolean metadataChanged = false;
        if (badge.getName() == null || badge.getName().isBlank()) {
            badge.setName(title);
            metadataChanged = true;
        }
        if (badge.getTitle() == null || badge.getTitle().isBlank()) {
            badge.setTitle(title);
            metadataChanged = true;
        }
        if (badge.getDescription() == null || badge.getDescription().isBlank()) {
            badge.setDescription(description);
            metadataChanged = true;
        }
        if (badge.getTier() == null || badge.getTier().isBlank()) {
            badge.setTier(tier);
            metadataChanged = true;
        }
        if (metadataChanged) {
            badge = badgeRepository.save(badge);
        }

        boolean alreadyAwarded = user.getBadges().stream()
                .anyMatch(existing -> code.equalsIgnoreCase(existing.getCode()));

        if (!alreadyAwarded) {
            user.getBadges().add(badge);
            // Algorithm 9B — Notify user of new badge
            notificationRepository.save(
                    Notification.builder()
                            .username(user.getUsername())
                            .message("🏆 You earned the \"" + title + "\" badge!")
                            .build()
            );
        }
    }

    // ================================================================
    // Algorithm 2 — Level formula: L = floor(sqrt(XP/100)) + 1
    // ================================================================
    private int computeLevel(long xp) {
        return (int) Math.floor(Math.sqrt(xp / 100.0)) + 1;
    }
}
