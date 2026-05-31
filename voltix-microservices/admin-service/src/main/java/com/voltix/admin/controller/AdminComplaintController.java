


package com.voltix.admin.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.voltix.admin.dto.admin.AdminComplaintSearchResponse;
import com.voltix.admin.dto.admin.UpdateComplaintStatusRequest;
import com.voltix.admin.dto.admin.UpdateComplaintStatusResponse;
import com.voltix.admin.service.AdminComplaintService;

@RestController
@RequestMapping("/api/admin/complaints")
@CrossOrigin(origins = "http://localhost:4200")
public class AdminComplaintController {

    private final AdminComplaintService adminComplaintService;

    public AdminComplaintController(AdminComplaintService adminComplaintService) {
        this.adminComplaintService = adminComplaintService;
    }

    @GetMapping("/search")
    public ResponseEntity<AdminComplaintSearchResponse> searchComplaints(
            @RequestParam(required = false) Long customerId,
            @RequestParam(required = false) String consumerNumber,
            @RequestParam(required = false) String complaintId,
            @RequestParam(required = false) String complaintType,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        AdminComplaintSearchResponse response = adminComplaintService.searchComplaints(
                customerId,
                consumerNumber,
                complaintId,
                complaintType,
                status,
                startDate,
                endDate,
                page,
                size
        );

        return ResponseEntity.ok(response);
    }

    @PatchMapping("/{complaintId}/status")
    public ResponseEntity<UpdateComplaintStatusResponse> updateComplaintStatus(
            @PathVariable String complaintId,
            @RequestBody UpdateComplaintStatusRequest request) {

        UpdateComplaintStatusResponse response =
                adminComplaintService.updateComplaintStatus(complaintId, request);

        return ResponseEntity.ok(response);
    }
}