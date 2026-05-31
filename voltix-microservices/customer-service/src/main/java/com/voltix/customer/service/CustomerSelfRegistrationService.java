package com.voltix.customer.service;

import java.util.HashMap;
import java.util.Map;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import com.voltix.customer.dto.auth.CustomerSelfRegistrationRequest;
import com.voltix.customer.dto.auth.CustomerSelfRegistrationResponse;
import com.voltix.customer.exception.BadRequestException;
import com.voltix.customer.exception.DuplicateResourceException;
import com.voltix.customer.feign.AdminServiceClient;
import com.voltix.customer.feign.AuthServiceClient;

@Service
public class CustomerSelfRegistrationService {

    private final AuthServiceClient authServiceClient;
    private final AdminServiceClient adminServiceClient;
    private final BCryptPasswordEncoder passwordEncoder;

    public CustomerSelfRegistrationService(AuthServiceClient authServiceClient,
                                            AdminServiceClient adminServiceClient) {
        this.authServiceClient = authServiceClient;
        this.adminServiceClient = adminServiceClient;
        this.passwordEncoder = new BCryptPasswordEncoder();
    }

    public CustomerSelfRegistrationResponse registerCustomer(CustomerSelfRegistrationRequest request) {

        validateRequest(request);

        // Check if user already exists
        try {
            Boolean exists = authServiceClient.userExists(request.getUsername());
            if (Boolean.TRUE.equals(exists)) {
                throw new DuplicateResourceException("User ID already exists. Please choose a different User ID.");
            }
        } catch (DuplicateResourceException e) {
            throw e;
        } catch (Exception e) {
            // auth-service may be down - continue
        }

        // Check if consumer exists
        try {
            Boolean exists = adminServiceClient.consumerExists(request.getConsumerNumber());
            if (Boolean.TRUE.equals(exists)) {
                throw new DuplicateResourceException("Consumer number already registered.");
            }
        } catch (DuplicateResourceException e) {
            throw e;
        } catch (Exception e) {
            // admin-service may be down - continue
        }

        // Check if email exists
        try {
            Boolean exists = adminServiceClient.existsByEmail(request.getEmail());
            if (Boolean.TRUE.equals(exists)) {
                throw new DuplicateResourceException("Email already exists.");
            }
        } catch (DuplicateResourceException e) {
            throw e;
        } catch (Exception e) {
            // admin-service may be down - continue
        }

        // Create user in auth-service
        String encodedPassword = passwordEncoder.encode(request.getPassword());
        Map<String, Object> userRequest = new HashMap<>();
        userRequest.put("username", request.getUsername());
        userRequest.put("passwordHash", encodedPassword);
        userRequest.put("role", "CUSTOMER");

        try {
            authServiceClient.createUser(userRequest);
        } catch (Exception e) {
            throw new BadRequestException("Failed to create user account.");
        }

        // Create customer in admin-service
        Map<String, Object> customerRequest = new HashMap<>();
        customerRequest.put("username", request.getUsername());
        customerRequest.put("fullName", request.getFullName());
        customerRequest.put("address", request.getAddress());
        customerRequest.put("email", request.getEmail());
        customerRequest.put("mobileNumber", request.getMobileNumber());
        customerRequest.put("customerType", request.getCustomerType());
        customerRequest.put("electricalSection", request.getElectricalSection());
        customerRequest.put("consumerNumber", request.getConsumerNumber());
        customerRequest.put("connectionType", "DOMESTIC");

        try {
            adminServiceClient.createCustomer(customerRequest);
        } catch (Exception e) {
            throw new BadRequestException("Failed to create customer profile.");
        }

        return new CustomerSelfRegistrationResponse(
                null,
                request.getFullName(),
                request.getEmail(),
                request.getConsumerNumber(),
                request.getUsername(),
                "Customer registered successfully."
        );
    }

    private void validateRequest(CustomerSelfRegistrationRequest request) {
        if (request.getUsername() == null || request.getUsername().trim().isEmpty()) {
            throw new BadRequestException("Username is required.");
        }
        if (request.getPassword() == null || request.getPassword().trim().isEmpty()) {
            throw new BadRequestException("Password is required.");
        }
        if (request.getFullName() == null || request.getFullName().trim().isEmpty()) {
            throw new BadRequestException("Full name is required.");
        }
        if (request.getEmail() == null || request.getEmail().trim().isEmpty()) {
            throw new BadRequestException("Email is required.");
        }
        if (request.getConsumerNumber() == null || request.getConsumerNumber().trim().isEmpty()) {
            throw new BadRequestException("Consumer number is required.");
        }
    }
}
