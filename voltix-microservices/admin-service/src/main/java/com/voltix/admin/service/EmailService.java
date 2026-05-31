package com.voltix.admin.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import com.voltix.admin.exception.BadRequestException;

@Service
public class EmailService {

    private final JavaMailSender javaMailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    public EmailService(JavaMailSender javaMailSender) {
        this.javaMailSender = javaMailSender;
    }

    public void sendPlainEmail(String toEmail, String subject, String body) {

        if (toEmail == null || toEmail.trim().isEmpty()) {
            throw new BadRequestException("Recipient email is required.");
        }

        try {
            SimpleMailMessage message = new SimpleMailMessage();

            message.setFrom(fromEmail);
            message.setTo(toEmail.trim());
            message.setSubject(subject);
            message.setText(body);

            javaMailSender.send(message);

        } catch (Exception e) {
            throw new BadRequestException("Failed to send email. Please check SMTP configuration.");
        }
    }
    
    public void sendOtpEmail(String toEmail, String customerName, String otp) {

        String subject = "Voltix Password Reset OTP";

        String body =
                "Dear " + customerName + ",\n\n"
                        + "Your OTP for password reset is: " + otp + "\n\n"
                        + "This OTP is valid for a limited time. Please do not share it with anyone.\n\n"
                        + "If you did not request this password reset, please ignore this email.\n\n"
                        + "Regards,\n"
                        + "Voltix Support Team";

        sendPlainEmail(toEmail, subject, body);
    }

    public void sendOtpEmail(String toEmail, String otp) {

        String subject = "Voltix Password Reset OTP";

        String body =
                "Dear Customer,\n\n"
                        + "Your OTP for password reset is: " + otp + "\n\n"
                        + "This OTP is valid for a limited time. Please do not share it with anyone.\n\n"
                        + "If you did not request this password reset, please ignore this email.\n\n"
                        + "Regards,\n"
                        + "Voltix Support Team";

        sendPlainEmail(toEmail, subject, body);
    }

    public void sendDefaultPasswordEmail(String toEmail,
                                         String customerName,
                                         String username,
                                         String defaultPassword) {

        String subject = "Voltix Account Created - Default Login Password";

        String body =
                "Dear " + customerName + ",\n\n"
                        + "Your Voltix electricity account has been created successfully.\n\n"
                        + "Login User ID: " + username + "\n"
                        + "Default Password: " + defaultPassword + "\n\n"
                        + "For security reasons, please change this default password after your first login.\n\n"
                        + "Regards,\n"
                        + "Voltix Support Team";

        sendPlainEmail(toEmail, subject, body);
    }

    public void sendPasswordChangedEmail(String toEmail, String customerName) {

        String subject = "Voltix Password Changed Successfully";

        String body =
                "Dear " + customerName + ",\n\n"
                        + "Your Voltix account password has been changed successfully.\n\n"
                        + "If you did not perform this action, please contact support immediately.\n\n"
                        + "Regards,\n"
                        + "Voltix Support Team";

        sendPlainEmail(toEmail, subject, body);
    }

    public void sendOtp(String toEmail, String otp) {
        sendOtpEmail(toEmail, otp);
    }

    public void sendPasswordResetOtp(String toEmail, String otp) {
        sendOtpEmail(toEmail, otp);
    }

    public void sendDefaultPassword(String toEmail,
                                    String customerName,
                                    String username,
                                    String defaultPassword) {
        sendDefaultPasswordEmail(toEmail, customerName, username, defaultPassword);
    }

    public void sendPasswordChangedConfirmation(String toEmail, String customerName) {
        sendPasswordChangedEmail(toEmail, customerName);
    }
}