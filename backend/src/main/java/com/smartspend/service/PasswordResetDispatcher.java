package com.smartspend.service;

import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Component;

/**
 * Dispatches password reset tokens via Spring Boot JavaMailSender when SMTP is configured.
 * Never logs raw reset tokens, SMTP passwords, or sensitive credentials.
 */
@Component
public class PasswordResetDispatcher {

    private final ObjectProvider<JavaMailSender> mailSenderProvider;

    @Value("${spring.mail.host:}")
    private String mailHost;

    @Value("${app.mail.from:no-reply@smartspend.app}")
    private String mailFrom;

    @Value("${app.mail.frontend-url:http://localhost:5173}")
    private String frontendUrl;

    public PasswordResetDispatcher(ObjectProvider<JavaMailSender> mailSenderProvider) {
        this.mailSenderProvider = mailSenderProvider;
    }

    public boolean isSmtpConfigured() {
        return mailHost != null && !mailHost.isBlank() && mailSenderProvider.getIfAvailable() != null;
    }

    public boolean dispatchResetToken(String email, String rawToken) {
        JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
        if (mailHost == null || mailHost.isBlank() || mailSender == null) {
            return false;
        }

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(mailFrom);
        message.setTo(email);
        message.setSubject("SmartSpend – Password Reset Request");
        message.setText(
            "You requested a password reset for your SmartSpend account.\n\n"
            + "Your single-use reset token (valid for 15 minutes):\n"
            + rawToken + "\n\n"
            + "Open SmartSpend Login -> Forgot Password -> Already have a reset token ("
            + frontendUrl + "/login) to set a new password.\n\n"
            + "If you did not request this, you can safely ignore this email."
        );

        try {
            mailSender.send(message);
            return true;
        } catch (MailException ex) {
            return false;
        }
    }
}
