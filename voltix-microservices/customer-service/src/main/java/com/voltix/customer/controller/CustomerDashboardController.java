



package com.voltix.customer.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.voltix.customer.dto.customer.CustomerDashboardResponse;
import com.voltix.customer.service.CustomerDashboardService;

@RestController
@RequestMapping("/api/customer")
@CrossOrigin(origins = "http://localhost:4200")
public class CustomerDashboardController {

    private final CustomerDashboardService customerDashboardService;

    public CustomerDashboardController(CustomerDashboardService customerDashboardService) {
        this.customerDashboardService = customerDashboardService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<CustomerDashboardResponse> getDashboard() {
        CustomerDashboardResponse response = customerDashboardService.getDashboard();
        return ResponseEntity.ok(response);
    }
}