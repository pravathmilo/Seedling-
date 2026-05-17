package com.gamified.environment.repo;

import com.gamified.environment.entity.UserQuizAttempt;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserQuizAttemptRepository extends JpaRepository<UserQuizAttempt, Long> {
    Optional<UserQuizAttempt> findByUsernameAndQuiz_Id(String username, Long quizId);
}
