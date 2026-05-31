package com.voltix.customer.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import java.time.LocalDateTime;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.voltix.customer.dto.customer.ComplaintCategoryResponse;
import com.voltix.customer.dto.customer.ComplaintDetailResponse;
import com.voltix.customer.dto.customer.ComplaintHistoryItemResponse;
import com.voltix.customer.dto.customer.ComplaintHistoryResponse;
import com.voltix.customer.dto.customer.ComplaintRegistrationRequest;
import com.voltix.customer.dto.customer.ComplaintRegistrationResponse;
import com.voltix.customer.dto.customer.ComplaintStatusListResponse;
import com.voltix.customer.dto.customer.ComplaintStatusResponse;
import com.voltix.customer.exception.BadRequestException;
import com.voltix.customer.exception.ResourceNotFoundException;
import com.voltix.customer.feign.AdminServiceClient;

@Service
public class CustomerComplaintService {

    private final AdminServiceClient adminServiceClient;

    public CustomerComplaintService(AdminServiceClient adminServiceClient) {
        this.adminServiceClient = adminServiceClient;
    }

    @SuppressWarnings("unchecked")
    public ComplaintRegistrationResponse registerComplaint(ComplaintRegistrationRequest request) {
        if (request.getConsumerNumber() == null || request.getConsumerNumber().trim().isEmpty()) {
            throw new BadRequestException("Consumer number is required.");
        }

        if (request.getComplaintType() == null || request.getComplaintType().trim().isEmpty()) {
            throw new BadRequestException("Complaint type is required.");
        }

        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        Map<String, Object> customer;
        try {
            customer = adminServiceClient.getCustomerByUsername(username);
        } catch (Exception e) {
            throw new ResourceNotFoundException("Customer profile not found.");
        }

        Long customerId = toLong(customer.get("customerId"));

        Map<String, Object> complaintRequest = Map.of(
                "customerId", customerId,
                "consumerNumber", request.getConsumerNumber(),
                "complaintType", request.getComplaintType(),
                "category", request.getCategory() != null ? request.getCategory() : "",
                "description", request.getDescription() != null ? request.getDescription() : ""
        );

        Map<String, Object> result;
        try {
            result = adminServiceClient.registerComplaint(complaintRequest);
        } catch (Exception e) {
            throw new BadRequestException("Failed to register complaint: " + e.getMessage());
        }

        return new ComplaintRegistrationResponse(
                (String) result.get("complaintId"),
                (String) result.get("status"),
                (String) result.get("message")
        );
    }

    @SuppressWarnings("unchecked")
    public ComplaintCategoryResponse getCategoriesByComplaintType(String complaintType) {
        if (complaintType == null || complaintType.trim().isEmpty()) {
            throw new BadRequestException("Complaint type is required.");
        }

        try {
            Map<String, Object> result = adminServiceClient.getComplaintCategories(complaintType);
            List<String> categories = (List<String>) result.get("categories");
            return new ComplaintCategoryResponse(
                    categories != null ? categories : List.of(),
                    "Categories fetched successfully."
            );
        } catch (Exception e) {
            // Return default categories based on type
            List<String> defaultCategories = getDefaultCategories(complaintType);
            return new ComplaintCategoryResponse(defaultCategories, "Categories fetched successfully.");
        }
    }

    @SuppressWarnings("unchecked")
    public ComplaintStatusListResponse getComplaintStatus(String complaintId, String status) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        Map<String, Object> customer;
        try {
            customer = adminServiceClient.getCustomerByUsername(username);
        } catch (Exception e) {
            throw new ResourceNotFoundException("Customer profile not found.");
        }

        Long customerId = toLong(customer.get("customerId"));

        List<Map<String, Object>> complaints;
        try {
            complaints = adminServiceClient.getComplaintsByCustomerId(customerId);
        } catch (Exception e) {
            complaints = List.of();
        }

        List<ComplaintStatusResponse> statusResponses = complaints.stream()
                .filter(c -> {
                    if (complaintId != null && !complaintId.trim().isEmpty()) {
                        return complaintId.equals(c.get("complaintId"));
                    }
                    if (status != null && !status.trim().isEmpty()) {
                        return status.equalsIgnoreCase((String) c.get("status"));
                    }
                    return true;
                })
                .map(c -> new ComplaintStatusResponse(
                        (String) c.get("complaintId"),
                        (String) c.get("complaintType"),
                        null, (String) c.get("category"),
                        (String) c.get("status"),
                        (String) c.get("description"),
                        (String) c.get("createdAt"),
                        (String) c.get("consumerNumber")
                ))
                .collect(Collectors.toList());

        String message = statusResponses.isEmpty() ? "No complaints found." : "Complaint status fetched successfully.";
        return new ComplaintStatusListResponse(statusResponses, message);
    }

    @SuppressWarnings("unchecked")
    public ComplaintHistoryResponse getComplaintHistory() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        Map<String, Object> customer;
        try {
            customer = adminServiceClient.getCustomerByUsername(username);
        } catch (Exception e) {
            throw new ResourceNotFoundException("Customer profile not found.");
        }

        Long customerId = toLong(customer.get("customerId"));

        List<Map<String, Object>> complaints;
        try {
            complaints = adminServiceClient.getComplaintsByCustomerId(customerId);
        } catch (Exception e) {
            complaints = List.of();
        }

        List<ComplaintHistoryItemResponse> historyItems = complaints.stream()
                .map(c -> new ComplaintHistoryItemResponse(
                        (String) c.get("complaintId"),
                        (String) c.get("consumerNumber"),
                        (String) c.get("complaintType"),
                        (String) c.get("category"),
                        (String) c.get("description"),
                        (String) c.get("status"),
                        (String) c.get("createdAt"),
                        (String) c.get("resolvedAt"),
                        (String) c.get("remarks")
                ))
                .collect(Collectors.toList());

        String message = historyItems.isEmpty() ? "No complaint history found." : "Complaint history fetched successfully.";
        return new ComplaintHistoryResponse(historyItems, message);
    }

    @SuppressWarnings("unchecked")
    public ComplaintDetailResponse getComplaintDetail(String complaintId) {
        if (complaintId == null || complaintId.trim().isEmpty()) {
            throw new BadRequestException("Complaint ID is required.");
        }

        Map<String, Object> complaint;
        try {
            complaint = adminServiceClient.getComplaintById(complaintId);
        } catch (Exception e) {
            throw new ResourceNotFoundException("Complaint not found.");
        }

        if (complaint == null) {
            throw new ResourceNotFoundException("Complaint not found.");
        }

        return new ComplaintDetailResponse(
                (String) complaint.get("complaintId"),
                toLong(complaint.get("customerId")),
                (String) complaint.get("customerName"),
                (String) complaint.get("consumerNumber"),
                (String) complaint.get("complaintType"),
                (String) complaint.get("category"),
                (String) complaint.get("description"),
                (String) complaint.get("preferredContactMethod"),
                (String) complaint.get("contactEmail"),
                (String) complaint.get("contactMobile"),
                (String) complaint.get("status"),
                toLocalDateTime(complaint.get("createdAt")),
                toLocalDateTime(complaint.get("lastUpdatedDate")),
                (String) complaint.get("notes"),
                (String) complaint.get("estimatedResolutionTime"),
                "Complaint details fetched successfully."
        );
    }

    private List<String> getDefaultCategories(String complaintType) {
        List<String> categories = new ArrayList<>();
        switch (complaintType.toUpperCase()) {
            case "BILLING":
                categories.add("Wrong Bill Amount");
                categories.add("Double Billing");
                categories.add("Bill Not Received");
                break;
            case "TECHNICAL":
                categories.add("Power Outage");
                categories.add("Voltage Fluctuation");
                categories.add("Faulty Meter");
                break;
            case "SERVICE":
                categories.add("New Connection");
                categories.add("Disconnection");
                categories.add("Reconnection");
                break;
            default:
                categories.add("General");
        }
        return categories;
    }

    private Long toLong(Object value) {
        if (value == null) return null;
        if (value instanceof Number) return ((Number) value).longValue();
        return Long.parseLong(value.toString());
    }

    private LocalDateTime toLocalDateTime(Object value) {
        if (value == null) return null;
        try {
            return LocalDateTime.parse(value.toString());
        } catch (Exception e) {
            return null;
        }
    }
}
