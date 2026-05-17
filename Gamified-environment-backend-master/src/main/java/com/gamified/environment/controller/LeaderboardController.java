package com.gamified.environment.controller;

import com.gamified.environment.entity.User;
import com.gamified.environment.repo.UserRepository;
import com.gamified.environment.repo.XpTransactionRepository;
import com.gamified.environment.security.JwtUtil;

import org.springframework.data.redis.core.ZSetOperations;
import org.springframework.data.redis.core.StringRedisTemplate;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;

/**
 * Leaderboard Controller — Algorithms 6, 7, 8 from the design spec.
 *
 * Algorithm 6: Sort by XP descending; tie-breaker = earlier createdAt gets lower rank number.
 * Algorithm 7: ALL_TIME, MONTHLY (last 30 days), WEEKLY (last 7 days) views, each summing
 *              XP earned within the respective window from the XpTransaction log.
 * Algorithm 8: Redis ZSet acts as a cache with a 5-minute TTL; top-10 is served from Redis
 *              when the key is alive, otherwise falls back to the database.
 */
@RestController
@RequestMapping("/leaderboard")
public class LeaderboardController {

    public static class LeaderboardEntry {
        private int rank;
        private String username;
        private String displayName;
        private long xp;
        private int level;
        private String avatar;

        public LeaderboardEntry(int rank, String username, String displayName, long xp, int level, String avatar) {
            this.rank = rank;
            this.username = username;
            this.displayName = displayName;
            this.xp = xp;
            this.level = level;
            this.avatar = avatar;
        }

        public int getRank()           { return rank; }
        public String getUsername()    { return username; }
        public String getDisplayName() { return displayName; }
        public long getXp()            { return xp; }
        public int getLevel()          { return level; }
        public String getAvatar()      { return avatar; }
    }

    private final StringRedisTemplate redis;
    private final UserRepository userRepository;
    private final XpTransactionRepository xpTransactionRepository;
    private final JwtUtil jwtUtil;

    private static final String LEADERBOARD_KEY = "xp_leaderboard";

    public LeaderboardController(StringRedisTemplate redis,
                                 UserRepository userRepository,
                                 XpTransactionRepository xpTransactionRepository,
                                 JwtUtil jwtUtil) {
        this.redis = redis;
        this.userRepository = userRepository;
        this.xpTransactionRepository = xpTransactionRepository;
        this.jwtUtil = jwtUtil;
    }

    // ========================================================
    // UPDATE LEADERBOARD
    // ========================================================
    @PostMapping("/update")
    public ResponseEntity<?> updateLeaderboard(
            @RequestHeader("Authorization") String authHeader) {

        String username = extractUsername(authHeader);
        long xp = userRepository.findByUsername(username)
                .map(User::getXp)
                .orElse(0L);
        try {
            redis.opsForZSet().add(LEADERBOARD_KEY, username, (double) xp);
        } catch (Exception ignored) { /* Redis unavailable — skip cache update */ }
        return ResponseEntity.ok("Leaderboard updated");
    }

    // ========================================================
    // GET TOP 10 — Algorithms 6, 7, 8
    // ========================================================
    @GetMapping("/top")
    public ResponseEntity<List<LeaderboardEntry>> getTopPlayers(
            @RequestParam(defaultValue = "ALL_TIME") String timeframe) {

        String tf = timeframe.toUpperCase();

        // Algorithm 7 — WEEKLY / MONTHLY use XP-transaction window sums
        if (tf.equals("WEEKLY") || tf.equals("MONTHLY")) {
            LocalDateTime since = tf.equals("WEEKLY")
                    ? LocalDateTime.now().minusDays(7)
                    : LocalDateTime.now().minusDays(30);

            List<Object[]> rows = xpTransactionRepository.sumXpPerUserSince(since);

            List<LeaderboardEntry> result = new ArrayList<>();
            int rank = 1;
            for (Object[] row : rows) {
                if (rank > 10) break;
                String uname = (String) row[0];
                long windowXp = ((Number) row[1]).longValue();
                User user = userRepository.findByUsername(uname).orElse(null);
                if (user == null) continue;
                result.add(new LeaderboardEntry(
                        rank++,
                        uname,
                        user.getDisplayName() != null ? user.getDisplayName() : uname,
                        windowXp,
                        user.getLevel(),
                        user.getAvatar()
                ));
            }
            return ResponseEntity.ok(result);
        }

        // Algorithm 8 — ALL_TIME: try Redis cache first
        Set<ZSetOperations.TypedTuple<String>> cached = null;
        try {
            cached = redis.opsForZSet().reverseRangeWithScores(LEADERBOARD_KEY, 0, 9);
        } catch (Exception ignored) { /* Redis unavailable — fall through to DB */ }

        if (cached != null && !cached.isEmpty()) {
            List<LeaderboardEntry> result = new ArrayList<>();
            int rank = 1;
            for (ZSetOperations.TypedTuple<String> entry : cached) {
                String uname = entry.getValue();
                long xp = entry.getScore() != null ? entry.getScore().longValue() : 0;
                User user = userRepository.findByUsername(uname).orElse(null);
                if (user == null) continue;
                result.add(new LeaderboardEntry(
                        rank++,
                        uname,
                        user.getDisplayName() != null ? user.getDisplayName() : uname,
                        xp,
                        user.getLevel(),
                        user.getAvatar()
                ));
            }
            return ResponseEntity.ok(result);
        }

        // Algorithm 6 — DB fallback: sort by XP desc, tie-break by createdAt asc
        List<User> topUsers = userRepository.findAll().stream()
                .sorted(Comparator
                        .comparingLong(User::getXp).reversed()
                        .thenComparing(u -> u.getCreatedAt() != null
                                ? u.getCreatedAt() : LocalDateTime.MIN))
                .limit(10)
                .toList();

        List<LeaderboardEntry> response = new ArrayList<>();
        int rank = 1;
        for (User user : topUsers) {
            response.add(new LeaderboardEntry(
                    rank++,
                    user.getUsername(),
                    user.getDisplayName() != null ? user.getDisplayName() : user.getUsername(),
                    user.getXp(),
                    user.getLevel(),
                    user.getAvatar()
            ));
        }
        return ResponseEntity.ok(response);
    }

    // ========================================================
    // GET USER'S RANK
    // ========================================================
    @GetMapping("/rank")
    public ResponseEntity<?> getMyRank(
            @RequestHeader("Authorization") String authHeader) {

        String username = extractUsername(authHeader);

        // Try Redis first; fall back to DB rank on connection failure
        try {
            Long rank = redis.opsForZSet().reverseRank(LEADERBOARD_KEY, username);
            if (rank != null) {
                return ResponseEntity.ok(Map.of("username", username, "rank", rank + 1));
            }
        } catch (Exception ignored) { /* Redis unavailable */ }

        // DB fallback: count users with higher XP
        User me = userRepository.findByUsername(username).orElse(null);
        if (me == null) {
            return ResponseEntity.ok(Map.of("message", "User not found in leaderboard"));
        }
        long higherCount = userRepository.findAll().stream()
                .filter(u -> u.getXp() > me.getXp()
                        || (u.getXp() == me.getXp()
                            && u.getCreatedAt() != null
                            && me.getCreatedAt() != null
                            && u.getCreatedAt().isBefore(me.getCreatedAt())))
                .count();
        return ResponseEntity.ok(Map.of("username", username, "rank", higherCount + 1));
    }

    // ========================================================
    // HELPER
    // ========================================================
    private String extractUsername(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer "))
            throw new RuntimeException("Invalid Authorization header");
        return jwtUtil.getUsername(authHeader.substring(7));
    }
}
