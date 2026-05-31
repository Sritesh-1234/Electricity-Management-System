package com.voltix.customer.service;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.voltix.customer.dto.customer.CustomerProfileResponse;
import com.voltix.customer.dto.customer.UpdateCustomerProfileRequest;
import com.voltix.customer.exception.ResourceNotFoundException;
import com.voltix.customer.feign.AdminServiceClient;

@Service
public class CustomerProfileService {

    private final AdminServiceClient adminServiceClient;

    public CustomerProfileService(AdminServiceClient adminServiceClient) {
        this.adminServiceClient = adminServiceClient;
    }

    @SuppressWarnings("unchecked")
    public CustomerProfileResponse getProfile() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();

        Map<String, Object> customer;
        try {
            customer = adminServiceClient.getCustomerByUsername(username);
        } catch (Exception e) {
            throw new ResourceNotFoundException("Customer profile not found.");
        }

        if (customer == null) {
            throw new ResourceNotFoundException("Customer profile not found.");
        }

        Long customerId = toLong(customer.get("customerId"));
        String fullName = (String) customer.get("fullName");
        String email = (String) customer.get("email");
        String mobile = (String) customer.get("mobileNumber");
        String address = (String) customer.get("address");

        List<Map<String, Object>> consumers;
        try {
            consumers = adminServiceClient.getConsumersByCustomerId(customerId);
        } catch (Exception e) {
            consumers = List.of();
        }

        List<String> consumerNumbers = consumers.stream()
                .map(c -> (String) c.get("consumerNumber"))
                .collect(Collectors.toList());

        String primaryConsumerNumber = consumerNumbers.isEmpty() ? null : consumerNumbers.get(0);

        return new CustomerProfileResponse(
                customerId,
                fullName,
                email,
                mobile,
                address,
                consumerNumbers,
                primaryConsumerNumber,
                "Profile loaded successfully."
        );
    }

    public CustomerProfileResponse updateProfile(UpdateCustomerProfileRequest request) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();

        Map<String, Object> customer;
        try {
            customer = adminServiceClient.getCustomerByUsername(username);
        } catch (Exception e) {
            throw new ResourceNotFoundException("Customer profile not found.");
        }

        if (customer == null) {
            throw new ResourceNotFoundException("Customer profile not found.");
        }

        Long customerId = toLong(customer.get("customerId"));

        Map<String, Object> updateRequest = Map.of(
                "fullName", request.getFullName() != null ? request.getFullName() : "",
                "address", request.getAddress() != null ? request.getAddress() : "",
                "mobileNumber", request.getMobileNumber() != null ? request.getMobileNumber() : ""
        );

        try {
            adminServiceClient.updateCustomerProfile(customerId, updateRequest);
        } catch (Exception e) {
            // Continue anyway
        }

        return getProfile();
    }

    private Long toLong(Object value) {
        if (value == null) return null;
        if (value instanceof Number) return ((Number) value).longValue();
        return Long.parseLong(value.toString());
    }
}
