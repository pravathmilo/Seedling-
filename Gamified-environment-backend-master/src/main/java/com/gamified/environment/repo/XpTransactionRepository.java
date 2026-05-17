package com.gamified.environment.repo;

import com.gamified.environment.entity.XpTransaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface XpTransactionRepository extends JpaRepository<XpTransaction, Long> {

    @Query("SELECT t.username, SUM(t.xpAwarded) FROM XpTransaction t " +
           "WHERE t.createdAt >= :since " +
           "GROUP BY t.username " +
           "ORDER BY SUM(t.xpAwarded) DESC")
    List<Object[]> sumXpPerUserSince(@Param("since") LocalDateTime since);
}
