package com.voltix.customer.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.voltix.customer.dto.customer.CustomerDashboardResponse;
import com.voltix.customer.dto.customer.DashboardConsumerResponse;
import com.voltix.customer.dto.customer.DashboardNavigationResponse;
import com.voltix.customer.dto.customer.LatestBillSummaryResponse;
import com.voltix.customer.exception.ResourceNotFoundException;
import com.voltix.customer.feign.AdminServiceClient;

@Service
public class CustomerDashboardService {

    private final AdminServiceClient adminServiceClient;

    public CustomerDashboardService(AdminServiceClient adminServiceClient) {
        this.adminServiceClient = adminServiceClient;
    }

    @SuppressWarnings("unchecked")
    public CustomerDashboardResponse getDashboard() {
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

        List<DashboardConsumerResponse> consumerResponses = consumers.stream()
                .map(c -> new DashboardConsumerResponse(
                        (String) c.get("consumerNumber"),
                        (String) c.get("address"),
                        (String) c.get("customerType"),
                        (String) c.get("connectionType"),
                        (String) c.get("connectionStatus")
                ))
                .collect(Collectors.toList());

        LatestBillSummaryResponse latestBill = null;

        List<DashboardNavigationResponse> navOptions = new ArrayList<>();
        navOptions.add(new DashboardNavigationResponse("View & Pay Bills", "/api/customer/bills/view-pay", "View and pay your electricity bills"));
        navOptions.add(new DashboardNavigationResponse("Bill History", "/api/customer/bills/history", "View your bill payment history"));
        navOptions.add(new DashboardNavigationResponse("Complaints", "/api/customer/complaints", "Register and track complaints"));
        navOptions.add(new DashboardNavigationResponse("Profile", "/api/customer/profile", "View and update your profile"));

        return new CustomerDashboardResponse(
                "Welcome, " + fullName + "!",
                customerId,
                fullName,
                email,
                mobile,
                address,
                consumerResponses,
                latestBill,
                navOptions,
                "Dashboard loaded successfully."
        );
    }

    private Long toLong(Object value) {
        if (value == null) return null;
        if (value instanceof Number) return ((Number) value).longValue();
        return Long.parseLong(value.toString());
    }
}
