
package com.voltix.admin.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.voltix.admin.dto.admin.AddCustomerRequest;
import com.voltix.admin.dto.admin.AddCustomerResponse;
import com.voltix.admin.dto.admin.AdminCustomerListResponse;
import com.voltix.admin.service.AdminCustomerService;

@RestController
@RequestMapping("/api/admin/customers")
@CrossOrigin(origins = "http://localhost:4200")
public class AdminCustomerController {

    private final AdminCustomerService adminCustomerService;

    public AdminCustomerController(AdminCustomerService adminCustomerService) {
        this.adminCustomerService = adminCustomerService;
    }

    @GetMapping
    public ResponseEntity<AdminCustomerListResponse> listCustomers() {
        AdminCustomerListResponse response = adminCustomerService.listCustomers();
        return ResponseEntity.ok(response);
    }

    @PostMapping
    public ResponseEntity<AddCustomerResponse> addCustomer(@RequestBody AddCustomerRequest request) {
        AddCustomerResponse response = adminCustomerService.addCustomer(request);
        return ResponseEntity.ok(response);
    }
}