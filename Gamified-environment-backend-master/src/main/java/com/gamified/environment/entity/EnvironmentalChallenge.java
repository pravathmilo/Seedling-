package com.gamified.environment.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "environmental_challenges")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EnvironmentalChallenge {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private String description;
    private String difficulty; // EASY | MEDIUM | HARD
    private String category;
    @Column(nullable = false)
    private Integer xpReward;

    /**
     * Weight factor W in the Eco-Impact formula S = B × W.
     * Reflects the environmental priority of this challenge category.
     * Default 1.0 (neutral). Values > 1 indicate higher environmental priority.
     */
    @Builder.Default
    @Column(nullable = false)
    private double weightFactor = 1.0;

    @Builder.Default
    @Column(nullable = false)
    private String challengeType = "SYSTEM"; // SYSTEM or COMMUNITY
}
