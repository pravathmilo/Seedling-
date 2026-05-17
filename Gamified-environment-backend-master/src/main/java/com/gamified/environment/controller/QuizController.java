package com.gamified.environment.controller;

import com.gamified.environment.entity.*;
import com.gamified.environment.repo.*;
import com.gamified.environment.security.JwtUtil;
import com.gamified.environment.service.GamificationService;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/quiz")
public class QuizController {

    private final LessonRepository lessonRepository;
    private final QuizRepository quizRepository;
    private final QuizQuestionRepository questionRepository;
    private final UserQuizAttemptRepository userQuizAttemptRepository;
    private final JwtUtil jwtUtil;
    private final GamificationService gamificationService;

    public QuizController(LessonRepository lessonRepository,
                          QuizRepository quizRepository,
                          QuizQuestionRepository questionRepository,
                          UserQuizAttemptRepository userQuizAttemptRepository,
                          JwtUtil jwtUtil,
                          GamificationService gamificationService) {

        this.lessonRepository = lessonRepository;
        this.quizRepository = quizRepository;
        this.questionRepository = questionRepository;
        this.userQuizAttemptRepository = userQuizAttemptRepository;
        this.jwtUtil = jwtUtil;
        this.gamificationService = gamificationService;
    }

    // =============================
    // CREATE QUIZ FOR LESSON
    // =============================
    @PostMapping("/lesson/{lessonId}")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ADMIN','EDUCATOR')")
    public ResponseEntity<?> createQuiz(
            @PathVariable Long lessonId,
            @RequestBody java.util.Map<String, Object> body) {

        Lesson lesson = lessonRepository.findById(lessonId)
                .orElseThrow(() -> new RuntimeException("Lesson not found"));

        if (lesson.getQuiz() != null) {
            return ResponseEntity.badRequest().body("This lesson already has a quiz");
        }

        Quiz quiz = new Quiz();
        quiz.setLesson(lesson);
        quiz.setTitle(body.getOrDefault("title", "Quiz").toString());
        if (body.containsKey("passingScore")) {
            quiz.setPassingScore(Integer.parseInt(body.get("passingScore").toString()));
        }
        if (body.containsKey("timeLimitSeconds")) {
            Object tl = body.get("timeLimitSeconds");
            if (tl != null && !tl.toString().isBlank()) {
                quiz.setTimeLimitSeconds(Integer.parseInt(tl.toString()));
            }
        }
        quizRepository.save(quiz);
        return ResponseEntity.ok(quiz);
    }

    // =============================
    // UPDATE QUIZ SETTINGS
    // =============================
    @PutMapping("/{quizId}")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ADMIN','EDUCATOR')")
    public ResponseEntity<?> updateQuiz(
            @PathVariable Long quizId,
            @RequestBody java.util.Map<String, Object> body) {

        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new RuntimeException("Quiz not found"));

        if (body.containsKey("title")) quiz.setTitle(body.get("title").toString());
        if (body.containsKey("passingScore")) {
            quiz.setPassingScore(Integer.parseInt(body.get("passingScore").toString()));
        }
        if (body.containsKey("timeLimitSeconds")) {
            Object tl = body.get("timeLimitSeconds");
            quiz.setTimeLimitSeconds(tl == null || tl.toString().isBlank() ? null : Integer.parseInt(tl.toString()));
        }
        quizRepository.save(quiz);
        return ResponseEntity.ok(quiz);
    }

    // =============================
    // DELETE QUIZ
    // =============================
    @DeleteMapping("/{quizId}")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ADMIN','EDUCATOR')")
    public ResponseEntity<?> deleteQuiz(@PathVariable Long quizId) {
        if (!quizRepository.existsById(quizId)) return ResponseEntity.notFound().build();
        quizRepository.deleteById(quizId);
        return ResponseEntity.ok("Quiz deleted");
    }

    // =============================
    // ADD QUESTION
    // =============================
    @PostMapping("/{quizId}/questions")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ADMIN','EDUCATOR')")
    public ResponseEntity<?> addQuestion(
            @PathVariable Long quizId,
            @RequestBody QuizQuestion question) {

        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new RuntimeException("Quiz not found"));

        question.setQuiz(quiz);
        questionRepository.save(question);
        return ResponseEntity.ok(question);
    }

    // =============================
    // UPDATE QUESTION
    // =============================
    @PutMapping("/questions/{questionId}")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ADMIN','EDUCATOR')")
    public ResponseEntity<?> updateQuestion(
            @PathVariable Long questionId,
            @RequestBody QuizQuestion updated) {

        QuizQuestion q = questionRepository.findById(questionId)
                .orElseThrow(() -> new RuntimeException("Question not found"));

        q.setQuestion(updated.getQuestion());
        q.setOptionA(updated.getOptionA());
        q.setOptionB(updated.getOptionB());
        q.setOptionC(updated.getOptionC());
        q.setOptionD(updated.getOptionD());
        q.setCorrectOption(updated.getCorrectOption());
        questionRepository.save(q);
        return ResponseEntity.ok(q);
    }

    // =============================
    // DELETE QUESTION
    // =============================
    @DeleteMapping("/questions/{questionId}")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ADMIN','EDUCATOR')")
    public ResponseEntity<?> deleteQuestion(@PathVariable Long questionId) {
        if (!questionRepository.existsById(questionId)) return ResponseEntity.notFound().build();
        questionRepository.deleteById(questionId);
        return ResponseEntity.ok("Question deleted");
    }

    // =============================
    // GET QUIZ FOR LESSON
    @GetMapping("/lesson/{lessonId}")
    public ResponseEntity<?> getQuizByLesson(@PathVariable Long lessonId) {

        Lesson lesson = lessonRepository.findById(lessonId)
                .orElseThrow(() -> new RuntimeException("Lesson not found"));

        Quiz quiz = quizRepository.findByLessonIdWithQuestions(lesson.getId())
                .orElse(null);

        if (quiz == null) {
            return ResponseEntity.badRequest().body("No quiz for this lesson");
        }

        return ResponseEntity.ok(quiz);
    }

    // =============================
    // SUBMIT QUIZ
    // =============================
    @PostMapping("/submit/{quizId}")
    public ResponseEntity<?> submitQuiz(
            @PathVariable Long quizId,
            @RequestBody Map<String, String> userAnswers,
            @RequestHeader("Authorization") String authHeader
    ) {

        if (userAnswers == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Answers are required"));
        }

        String username = extractUsername(authHeader);

        Quiz quiz = quizRepository.findByIdWithQuestions(quizId)
                .orElseThrow(() -> new RuntimeException("Quiz not found"));

        int total = quiz.getQuestions().size();
        int correct = 0;

        for (QuizQuestion q : quiz.getQuestions()) {
            String userAnswer = userAnswers.get(String.valueOf(q.getId()));
            String normalizedUserAnswer = userAnswer == null ? null : userAnswer.trim();
            String normalizedCorrectOption = q.getCorrectOption() == null ? null : q.getCorrectOption().trim();

            if (normalizedUserAnswer != null
                    && normalizedCorrectOption != null
                    && normalizedUserAnswer.equalsIgnoreCase(normalizedCorrectOption)) {
                correct++;
            }
        }

        // Example XP: +10 per correct answer
        int xpEarned = correct * 10;

        UserQuizAttempt existingAttempt = userQuizAttemptRepository
            .findByUsernameAndQuiz_Id(username, quizId)
            .orElse(null);

        int previousXp = existingAttempt != null ? existingAttempt.getXpAwarded() : 0;

        UserQuizAttempt attempt = existingAttempt != null
            ? existingAttempt
            : UserQuizAttempt.builder()
            .username(username)
            .quiz(quiz)
            .build();

        attempt.setTotalQuestions(total);
        attempt.setCorrectAnswers(correct);
        attempt.setXpAwarded(xpEarned);
        attempt.setSubmittedAt(LocalDateTime.now());
        try {
            userQuizAttemptRepository.save(attempt);
        } catch (DataIntegrityViolationException ex) {
            // In case of concurrent first submits, fall back to updating the now-existing row.
            UserQuizAttempt concurrentAttempt = userQuizAttemptRepository
                    .findByUsernameAndQuiz_Id(username, quizId)
                    .orElseThrow(() -> ex);
            concurrentAttempt.setTotalQuestions(total);
            concurrentAttempt.setCorrectAnswers(correct);
            concurrentAttempt.setXpAwarded(xpEarned);
            concurrentAttempt.setSubmittedAt(LocalDateTime.now());
            userQuizAttemptRepository.save(concurrentAttempt);
        }

        int xpDelta = xpEarned - previousXp;
        if (xpDelta > 0) {
            gamificationService.awardXp(username, xpDelta, "QUIZ");
        }

        return ResponseEntity.ok(Map.of(
                "totalQuestions", total,
                "correctAnswers", correct,
            "xpAwarded", xpEarned,
            "previousXpAwarded", previousXp,
            "xpDeltaAwarded", Math.max(xpDelta, 0)
        ));
    }

    // Extract username from JWT
    private String extractUsername(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new RuntimeException("Invalid Authorization header");
        }
        String token = authHeader.substring(7);
        return jwtUtil.getUsername(token);
    }
}
