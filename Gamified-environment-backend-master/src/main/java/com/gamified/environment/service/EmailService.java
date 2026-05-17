package com.gamified.environment.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromAddress;

    @Value("${app.base-url}")
    private String baseUrl;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendVerificationEmail(String toEmail, String token) {
        String verificationLink = baseUrl + "/verify-email?token=" + token;

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromAddress);
        message.setTo(toEmail);
        message.setSubject("Verify your EcoGamify account");
        message.setText(
            "Welcome to EcoGamify!\n\n" +
            "Please verify your email address by clicking the link below:\n\n" +
            verificationLink + "\n\n" +
            "This link will remain valid until your account is verified.\n\n" +
            "If you did not create this account, you can safely ignore this email."
        );

        mailSender.send(message);
    }
}
