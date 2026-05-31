package com.voltix.auth.repository;

import com.voltix.auth.entity.PasswordResetOtp;
import com.voltix.auth.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface PasswordResetOtpRepository extends JpaRepository<PasswordResetOtp, Long> {
    Optional<PasswordResetOtp> findTopByUserAndUsedFalseOrderByCreatedAtDesc(User user);
    Optional<PasswordResetOtp> findByOtpSessionIdAndUsedFalse(String otpSessionId);
    Optional<PasswordResetOtp> findByResetTokenAndUsedFalse(String resetToken);
}
