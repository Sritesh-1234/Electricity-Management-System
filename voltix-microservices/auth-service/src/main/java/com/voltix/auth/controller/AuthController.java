
package com.voltix.auth.controller;

import org.springframework.http.ResponseEntity;



import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.voltix.auth.dto.ApiResponse;
import com.voltix.auth.dto.auth.ChangePasswordRequest;
import com.voltix.auth.dto.auth.ForgotPasswordRequest;
import com.voltix.auth.dto.auth.LoginRequest;
import com.voltix.auth.dto.auth.LoginResponse;
import com.voltix.auth.dto.auth.RegisterRequest;
import com.voltix.auth.dto.auth.RegisterResponse;
import com.voltix.auth.dto.auth.ResetPasswordRequest;
import com.voltix.auth.dto.auth.VerifyOtpRequest;
import com.voltix.auth.service.AuthService;


import com.voltix.auth.dto.auth.ForgotPasswordResponse;
import com.voltix.auth.dto.auth.VerifyOtpResponse;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:4200")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@RequestBody LoginRequest request) {
        LoginResponse response = authService.login(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/register")
    public ResponseEntity<RegisterResponse> register(@RequestBody RegisterRequest request) {
        RegisterResponse response = authService.registerCustomer(request);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/change-password")
    public ResponseEntity<ApiResponse> changePassword(@RequestBody ChangePasswordRequest request) {
        ApiResponse response = authService.changePassword(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<ForgotPasswordResponse> forgotPassword(@RequestBody ForgotPasswordRequest request) {
        ForgotPasswordResponse response = authService.forgotPassword(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<VerifyOtpResponse> verifyOtp(@RequestBody VerifyOtpRequest request) {
        VerifyOtpResponse response = authService.verifyOtp(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/reset-password")
    public ResponseEntity<ApiResponse> resetPassword(@RequestBody ResetPasswordRequest request) {
        ApiResponse response = authService.resetPassword(request);
        return ResponseEntity.ok(response);
    }
}