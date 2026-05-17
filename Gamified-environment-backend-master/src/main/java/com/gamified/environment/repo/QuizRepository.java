package com.gamified.environment.repo;

import com.gamified.environment.entity.Quiz;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface QuizRepository extends JpaRepository<Quiz, Long> {

	@Query("SELECT DISTINCT q FROM Quiz q LEFT JOIN FETCH q.questions WHERE q.lesson.id = :lessonId")
	Optional<Quiz> findByLessonIdWithQuestions(@Param("lessonId") Long lessonId);

	@Query("SELECT DISTINCT q FROM Quiz q LEFT JOIN FETCH q.questions WHERE q.id = :quizId")
	Optional<Quiz> findByIdWithQuestions(@Param("quizId") Long quizId);
}
