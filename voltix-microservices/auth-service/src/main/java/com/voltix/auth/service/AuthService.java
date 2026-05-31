package com.voltix.auth.service;

import java.time.LocalDateTime;
import java.util.UUID;
import java.util.Optional;

import com.voltix.auth.dto.auth.CreateCustomerRequest;
import com.voltix.auth.dto.auth.CustomerInfoResponse;
import com.voltix.auth.dto.auth.ForgotPasswordResponse;
import com.voltix.auth.dto.auth.VerifyOtpResponse;
import com.voltix.auth.feign.AdminServiceClient;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.voltix.auth.dto.ApiResponse;
import com.voltix.auth.dto.auth.ChangePasswordRequest;
import com.voltix.auth.dto.auth.ForgotPasswordRequest;
import com.voltix.auth.dto.auth.LoginRequest;
import com.voltix.auth.dto.auth.LoginResponse;
import com.voltix.auth.dto.auth.RegisterRequest;
import com.voltix.auth.dto.auth.RegisterResponse;
import com.voltix.auth.dto.auth.ResetPasswordRequest;
import com.voltix.auth.dto.auth.VerifyOtpRequest;
import com.voltix.auth.entity.PasswordResetOtp;
import com.voltix.auth.entity.Role;
import com.voltix.auth.entity.User;
import com.voltix.auth.entity.UserStatus;
import com.voltix.auth.exception.BadRequestException;
import com.voltix.auth.exception.DuplicateResourceException;
import com.voltix.auth.exception.ResourceNotFoundException;
import com.voltix.auth.repository.PasswordResetOtpRepository;
import com.voltix.auth.repository.UserRepository;
import com.voltix.auth.security.Jwtutil;
import com.voltix.auth.util.PasswordUtil;
import com.voltix.auth.util.ValidationUtil;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final PasswordResetOtpRepository passwordResetOtpRepository;
    private final PasswordEncoder passwordEncoder;
    private final Jwtutil jwtUtil;
    private final EmailService emailService;
    private final AdminServiceClient adminServiceClient;

    @Value("${app.jwt.expiration}")
    private Long jwtExpiration;

    public AuthService(AuthenticationManager authenticationManager,
                       UserRepository userRepository,
                       PasswordResetOtpRepository passwordResetOtpRepository,
                       PasswordEncoder passwordEncoder,
                       Jwtutil jwtUtil,
                       EmailService emailService,
                       AdminServiceClient adminServiceClient) {
        this.authenticationManager = authenticationManager;
        this.userRepository = userRepository;
        this.passwordResetOtpRepository = passwordResetOtpRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
        this.emailService = emailService;
        this.adminServiceClient = adminServiceClient;
    }

    public LoginResponse login(LoginRequest request) {

        if (request == null) {
            throw new BadRequestException("Login request cannot be empty.");
        }

        if (request.getUsername() == null || request.getUsername().trim().isEmpty()) {
            throw new BadRequestException("User ID is required.");
        }

        if (request.getPassword() == null || request.getPassword().trim().isEmpty()) {
            throw new BadRequestException("Password is required.");
        }

        if (request.getRole() == null || request.getRole().trim().isEmpty()) {
            throw new BadRequestException("Role is required.");
        }

        User resolvedUser = findUserByUsernameOrEmail(request.getUsername().trim());
        String actualUsername = resolvedUser.getUsername();

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        actualUsername,
                        request.getPassword()
                )
        );

        User user = userRepository.findByUsername(actualUsername)
                .orElseThrow(() -> new BadRequestException("Invalid credentials"));

        if (user.getStatus() != UserStatus.ACTIVE) {
            throw new BadRequestException("Account inactive");
        }

        Role selectedRole = parseLoginRole(request.getRole());

        if (user.getRole() != selectedRole) {
            throw new BadRequestException(
                    "Selected role does not match this account. Please select the correct role."
            );
        }

        String token = jwtUtil.generateToken(user);

        Long customerId = null;
        String customerName = null;

        if (user.getRole() == Role.CUSTOMER) {
            try {
                CustomerInfoResponse customer = adminServiceClient.getCustomerByUsername(actualUsername);
                if (customer != null) {
                    customerId = customer.getCustomerId();
                    customerName = customer.getFullName();
                }
            } catch (Exception e) {
                // admin-service might not be available yet; login still succeeds
            }
        }

        return new LoginResponse(
                token,
                user.getUserId(),
                user.getUsername(),
                user.getRole().name(),
                customerId,
                customerName,
                Boolean.TRUE.equals(user.getForcePasswordChange()),
                jwtExpiration,
                "Login successful"
        );
    }

    private Role parseLoginRole(String role) {

        String normalizedRole = role.trim().toUpperCase();

        if (normalizedRole.equals("USER")) {
            normalizedRole = "CUSTOMER";
        }

        try {
            return Role.valueOf(normalizedRole);
        } catch (Exception e) {
            throw new BadRequestException("Invalid role. Allowed values are ADMIN, SME, or CUSTOMER.");
        }
    }

    public RegisterResponse registerCustomer(RegisterRequest request) {

        validateRegistrationRequest(request);

        if (userRepository.existsByUsername(request.getUsername())) {
            throw new DuplicateResourceException("User ID already exists. Please choose a different User ID.");
        }

        try {
            boolean emailExists = adminServiceClient.existsByEmail(request.getEmail());
            if (emailExists) {
                throw new DuplicateResourceException("Email already exists.");
            }
        } catch (DuplicateResourceException e) {
            throw e;
        } catch (Exception e) {
            // admin-service might not be available - continue
        }

        User user = new User(
                request.getUsername(),
                passwordEncoder.encode(request.getPassword()),
                Role.CUSTOMER,
                false,
                UserStatus.ACTIVE
        );

        User savedUser = userRepository.save(user);

        // Determine connection type from customer type
        String customerType = request.getCustomerType().toUpperCase();
        String connectionType = customerType.equals("RESIDENTIAL") ? "DOMESTIC" : "COMMERCIAL";

        // Create customer and consumer in admin-service via Feign
        CreateCustomerRequest createRequest = new CreateCustomerRequest();
        createRequest.setUserId(savedUser.getUserId());
        createRequest.setUsername(savedUser.getUsername());
        createRequest.setFullName(request.getFullName());
        createRequest.setAddress(request.getAddress());
        createRequest.setEmail(request.getEmail());
        createRequest.setMobileNumber(request.getMobileNumber());
        createRequest.setCustomerType(customerType);
        createRequest.setElectricalSection(request.getElectricalSection());
        createRequest.setConsumerNumber(request.getConsumerNumber());
        createRequest.setConnectionType(connectionType);

        CustomerInfoResponse customerInfo;
        try {
            customerInfo = adminServiceClient.createCustomer(createRequest);
        } catch (Exception e) {
            // Rollback user creation if admin-service fails
            userRepository.delete(savedUser);
            throw new BadRequestException("Registration failed: unable to create customer profile. " + e.getMessage());
        }

        return new RegisterResponse(
                customerInfo.getCustomerId(),
                customerInfo.getFullName(),
                customerInfo.getEmail(),
                request.getConsumerNumber(),
                "Registration successful"
        );
    }

    public ApiResponse changePassword(ChangePasswordRequest request) {

        String username = SecurityContextHolder.getContext().getAuthentication().getName();

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));

        if (!passwordEncoder.matches(request.getOldPassword(), user.getPasswordHash())) {
            throw new BadRequestException("Old password is incorrect.");
        }

        validateNewPassword(request.getNewPassword(), request.getConfirmNewPassword());

        if (passwordEncoder.matches(request.getNewPassword(), user.getPasswordHash())) {
            throw new BadRequestException("New password cannot be same as old password.");
        }

        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        user.setForcePasswordChange(false);
        userRepository.save(user);

        try {
            CustomerInfoResponse customer = adminServiceClient.getCustomerByUsername(username);
            if (customer != null) {
                emailService.sendPasswordChangedEmail(
                        customer.getEmail(),
                        customer.getFullName()
                );
            }
        } catch (Exception ignored) {
            // Password is already saved; notification email must not block success.
        }

        return new ApiResponse("Password changed successfully");
    }

    public ForgotPasswordResponse forgotPassword(ForgotPasswordRequest request) {

        if (request.getUserIdOrEmail() == null || request.getUserIdOrEmail().trim().isEmpty()) {
            throw new BadRequestException("User ID or Email is required.");
        }

        User user = findUserByUsernameOrEmail(request.getUserIdOrEmail().trim());

        String toEmail;
        String displayName;

        try {
            CustomerInfoResponse customer = adminServiceClient.getCustomerByUsername(user.getUsername());
            if (customer != null) {
                toEmail = customer.getEmail();
                displayName = customer.getFullName();
            } else if (ValidationUtil.isValidEmail(request.getUserIdOrEmail().trim())) {
                toEmail = request.getUserIdOrEmail().trim();
                displayName = user.getUsername();
            } else {
                throw new BadRequestException(
                        "Please enter your registered email address for password recovery."
                );
            }
        } catch (BadRequestException e) {
            throw e;
        } catch (Exception e) {
            if (ValidationUtil.isValidEmail(request.getUserIdOrEmail().trim())) {
                toEmail = request.getUserIdOrEmail().trim();
                displayName = user.getUsername();
            } else {
                throw new BadRequestException(
                        "Please enter your registered email address for password recovery."
                );
            }
        }

        String otp = PasswordUtil.generateOtp();
        String otpSessionId = UUID.randomUUID().toString();

        PasswordResetOtp passwordResetOtp = new PasswordResetOtp(
                user,
                otp,
                LocalDateTime.now().plusMinutes(10),
                false
        );

        passwordResetOtp.setOtpSessionId(otpSessionId);
        passwordResetOtp.setVerified(false);

        passwordResetOtpRepository.save(passwordResetOtp);

        emailService.sendOtpEmail(
                toEmail,
                displayName,
                otp
        );

        return new ForgotPasswordResponse(
                otpSessionId,
                "OTP has been sent to registered email."
        );
    }

    public VerifyOtpResponse verifyOtp(VerifyOtpRequest request) {

        if (request.getOtpSessionId() == null || request.getOtpSessionId().trim().isEmpty()) {
            throw new BadRequestException("OTP session is required.");
        }

        PasswordResetOtp otp = passwordResetOtpRepository
                .findByOtpSessionIdAndUsedFalse(request.getOtpSessionId().trim())
                .orElseThrow(() -> new BadRequestException("Invalid or expired OTP session."));

        validateOtp(otp, request.getOtpCode());

        String resetToken = UUID.randomUUID().toString();

        otp.setVerified(true);
        otp.setResetToken(resetToken);
        passwordResetOtpRepository.save(otp);

        return new VerifyOtpResponse(
                resetToken,
                "OTP verified successfully."
        );
    }

    public ApiResponse resetPassword(ResetPasswordRequest request) {

        if (request.getResetToken() == null || request.getResetToken().trim().isEmpty()) {
            throw new BadRequestException("Reset token is required.");
        }

        PasswordResetOtp otp = passwordResetOtpRepository
                .findByResetTokenAndUsedFalse(request.getResetToken().trim())
                .orElseThrow(() -> new BadRequestException("Invalid or expired reset token."));

        if (!Boolean.TRUE.equals(otp.getVerified())) {
            throw new BadRequestException("OTP is not verified.");
        }

        if (otp.getExpiryTime().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("Reset token expired. Please request a new OTP.");
        }

        validateNewPassword(request.getNewPassword(), request.getConfirmNewPassword());

        User user = otp.getUser();

        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        user.setForcePasswordChange(false);
        userRepository.save(user);

        otp.setUsed(true);
        passwordResetOtpRepository.save(otp);

        try {
            CustomerInfoResponse customer = adminServiceClient.getCustomerByUsername(user.getUsername());
            if (customer != null) {
                emailService.sendPasswordChangedEmail(
                        customer.getEmail(),
                        customer.getFullName()
                );
            }
        } catch (Exception ignored) {
            // Password already reset; notification email must not block success.
        }

        return new ApiResponse("Password reset successfully.");
    }

    private void validateRegistrationRequest(RegisterRequest request) {

        if (!ValidationUtil.isValidConsumerNumber(request.getConsumerNumber())) {
            throw new BadRequestException("Please enter a valid Consumer Number.");
        }

        if (!ValidationUtil.isValidFullName(request.getFullName())) {
            throw new BadRequestException("Full Name is required and should contain only characters with maximum 50 characters.");
        }

        if (!ValidationUtil.isValidAddress(request.getAddress())) {
            throw new BadRequestException("Address is required and should meet minimum character requirements.");
        }

        if (!ValidationUtil.isValidEmail(request.getEmail())) {
            throw new BadRequestException("Incorrect email format.");
        }

        if (!ValidationUtil.isValidMobile(request.getMobileNumber())) {
            throw new BadRequestException("Mobile number is invalid.");
        }

        if (!ValidationUtil.isValidUsername(request.getUsername())) {
            throw new BadRequestException("User ID must be minimum 5 and maximum 20 characters.");
        }

        if (!ValidationUtil.isStrongPassword(request.getPassword())) {
            throw new BadRequestException("Password must be minimum 8 characters and include uppercase, lowercase, number, and special character.");
        }

        if (request.getConfirmPassword() == null || !request.getConfirmPassword().equals(request.getPassword())) {
            throw new BadRequestException("Passwords do not match.");
        }

        if (request.getCustomerType() == null || request.getCustomerType().trim().isEmpty()) {
            throw new BadRequestException("Customer Type is required.");
        }

        if (request.getElectricalSection() == null || request.getElectricalSection().trim().isEmpty()) {
            throw new BadRequestException("Electrical Section is required.");
        }
    }

    private User findUserByUsernameOrEmail(String userIdOrEmail) {

        if (userIdOrEmail == null || userIdOrEmail.trim().isEmpty()) {
            throw new BadRequestException("User ID or Email is required.");
        }

        // First try to find by username directly
        Optional<User> userOpt = userRepository.findByUsername(userIdOrEmail);
        if (userOpt.isPresent()) {
            return userOpt.get();
        }

        // If not found, try to find by email via admin-service
        if (ValidationUtil.isValidEmail(userIdOrEmail)) {
            try {
                CustomerInfoResponse customer = adminServiceClient.getCustomerByEmail(userIdOrEmail);
                if (customer != null && customer.getUsername() != null) {
                    return userRepository.findByUsername(customer.getUsername())
                            .orElseThrow(() -> new ResourceNotFoundException("User not found."));
                }
            } catch (Exception e) {
                // admin-service might not be available
            }
        }

        throw new ResourceNotFoundException("User not found.");
    }

    private void validateOtp(PasswordResetOtp otp, String otpCode) {

        if (otpCode == null || !otpCode.matches("\\d{6}")) {
            throw new BadRequestException("Invalid OTP format.");
        }

        if (otp.getUsed()) {
            throw new BadRequestException("OTP already used.");
        }

        if (otp.getExpiryTime().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("OTP expired.");
        }

        if (!otp.getOtpCode().equals(otpCode)) {
            throw new BadRequestException("Invalid OTP.");
        }
    }

    private void validateNewPassword(String newPassword, String confirmNewPassword) {

        if (!ValidationUtil.isStrongPassword(newPassword)) {
            throw new BadRequestException("Password must be minimum 8 characters and include uppercase, lowercase, number, and special character.");
        }

        if (confirmNewPassword == null || !confirmNewPassword.equals(newPassword)) {
            throw new BadRequestException("Passwords do not match.");
        }
    }
}