package com.gamified.environment.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "quizzes")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Quiz {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;

    @Builder.Default
    private Integer passingScore = 70;    // percent required to pass

    private Integer timeLimitSeconds;     // null = no limit

    // One quiz → many questions
    @OneToMany(mappedBy = "quiz", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<QuizQuestion> questions = new ArrayList<>();

    // One-to-one with a lesson
    @JsonIgnore
    @OneToOne
    @JoinColumn(name = "lesson_id")
    private Lesson lesson;
}
