

package com.voltix.admin.controller;

import java.util.List;


import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.voltix.admin.dto.admin.AddConsumerRequest;
import com.voltix.admin.dto.admin.AddConsumerResponse;
import com.voltix.admin.dto.admin.ConsumerListItemResponse;
import com.voltix.admin.dto.admin.ConsumerListResponse;
import com.voltix.admin.dto.admin.UpdateConnectionStatusRequest;
import com.voltix.admin.dto.admin.UpdateConnectionStatusResponse;
import com.voltix.admin.dto.admin.UpdateConsumerRequest;
import com.voltix.admin.dto.admin.UpdateConsumerResponse;
import com.voltix.admin.service.AdminCustomerService;

import com.voltix.admin.dto.admin.ValidateConsumerResponse;
@RestController
@RequestMapping("/api/admin/consumers")
@CrossOrigin(origins = "http://localhost:4200")
public class AdminConsumerController {

    private final AdminCustomerService adminCustomerService;

    public AdminConsumerController(AdminCustomerService adminCustomerService) {
        this.adminCustomerService = adminCustomerService;
    }

    @PostMapping
    public ResponseEntity<AddConsumerResponse> addConsumer(@RequestBody AddConsumerRequest request) {
        AddConsumerResponse response = adminCustomerService.addConsumer(request);
        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<ConsumerListResponse> getConsumers(
            @RequestParam(required = false) String electricalSection,
            @RequestParam(required = false) String customerType,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        ConsumerListResponse response = adminCustomerService.getConsumers(
                electricalSection,
                customerType,
                page,
                size
        );

        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/validate")
    public ResponseEntity<ValidateConsumerResponse> validateConsumer(
            @RequestParam String consumerNumber) {

        ValidateConsumerResponse response = adminCustomerService.validateConsumer(consumerNumber);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/search")
    public ResponseEntity<List<ConsumerListItemResponse>> searchConsumers(
            @RequestParam String keyword) {

        List<ConsumerListItemResponse> response = adminCustomerService.searchConsumers(keyword);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{consumerNumber}")
    public ResponseEntity<ConsumerListItemResponse> getConsumer(
            @PathVariable String consumerNumber) {

        ConsumerListItemResponse response = adminCustomerService.getConsumerByNumber(consumerNumber);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{consumerNumber}")
    public ResponseEntity<UpdateConsumerResponse> updateConsumer(
            @PathVariable String consumerNumber,
            @RequestBody UpdateConsumerRequest request) {

        UpdateConsumerResponse response = adminCustomerService.updateConsumer(consumerNumber, request);
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/{consumerNumber}/connection-status")
    public ResponseEntity<UpdateConnectionStatusResponse> updateConnectionStatus(
            @PathVariable String consumerNumber,
            @RequestBody UpdateConnectionStatusRequest request) {

        UpdateConnectionStatusResponse response =
                adminCustomerService.updateConnectionStatus(consumerNumber, request);

        return ResponseEntity.ok(response);
    }
}