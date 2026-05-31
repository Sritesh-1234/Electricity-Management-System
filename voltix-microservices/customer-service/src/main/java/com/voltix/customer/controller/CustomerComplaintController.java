

package com.voltix.customer.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.voltix.customer.dto.customer.ComplaintCategoryResponse;
import com.voltix.customer.dto.customer.ComplaintDetailResponse;
import com.voltix.customer.dto.customer.ComplaintHistoryResponse;
import com.voltix.customer.dto.customer.ComplaintRegistrationRequest;
import com.voltix.customer.dto.customer.ComplaintRegistrationResponse;
import com.voltix.customer.dto.customer.ComplaintStatusListResponse;
import com.voltix.customer.service.CustomerComplaintService;


@RestController
@RequestMapping("/api/customer/complaints")
@CrossOrigin(origins = "http://localhost:4200")
public class CustomerComplaintController {

    private final CustomerComplaintService customerComplaintService;

    public CustomerComplaintController(CustomerComplaintService customerComplaintService) {
        this.customerComplaintService = customerComplaintService;
    }

    @PostMapping
    public ResponseEntity<ComplaintRegistrationResponse> registerComplaint(
            @RequestBody ComplaintRegistrationRequest request) {

        ComplaintRegistrationResponse response = customerComplaintService.registerComplaint(request);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/categories")
    public ResponseEntity<ComplaintCategoryResponse> getCategoriesByComplaintType(
            @RequestParam String complaintType) {

        ComplaintCategoryResponse response =
                customerComplaintService.getCategoriesByComplaintType(complaintType);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/status")
    public ResponseEntity<ComplaintStatusListResponse> getComplaintStatus(
            @RequestParam(required = false) String complaintId,
            @RequestParam(required = false) String status) {

        ComplaintStatusListResponse response =
                customerComplaintService.getComplaintStatus(complaintId, status);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/history")
    public ResponseEntity<ComplaintHistoryResponse> getComplaintHistory() {

        ComplaintHistoryResponse response = customerComplaintService.getComplaintHistory();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{complaintId}")
    public ResponseEntity<ComplaintDetailResponse> getComplaintDetail(
            @PathVariable String complaintId) {

        ComplaintDetailResponse response = customerComplaintService.getComplaintDetail(complaintId);
        return ResponseEntity.ok(response);
    }
}