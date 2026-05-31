

package com.voltix.sme.controller;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.voltix.sme.dto.sme.SmeComplaintSearchResponse;
import com.voltix.sme.dto.sme.SmeUpdateComplaintStatusRequest;
import com.voltix.sme.dto.sme.SmeUpdateComplaintStatusResponse;
import com.voltix.sme.service.SmeComplaintService;

@RestController
@RequestMapping("/api/sme/complaints")
@CrossOrigin(origins = "http://localhost:4200")
public class SmeComplaintController {

    private final SmeComplaintService smeComplaintService;

    public SmeComplaintController(SmeComplaintService smeComplaintService) {
        this.smeComplaintService = smeComplaintService;
    }

    @GetMapping
    public ResponseEntity<SmeComplaintSearchResponse> getComplaints(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Long customerId,
            @RequestParam(required = false) String consumerNumber,
            @RequestParam(required = false) String complaintId,
            @RequestParam(required = false) String complaintType,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String priority,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        SmeComplaintSearchResponse response = smeComplaintService.searchComplaints(
                keyword,
                customerId,
                consumerNumber,
                complaintId,
                complaintType,
                status,
                priority,
                startDate,
                endDate,
                page,
                size
        );

        return ResponseEntity.ok(response);
    }

    @GetMapping("/search")
    public ResponseEntity<SmeComplaintSearchResponse> searchComplaints(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Long customerId,
            @RequestParam(required = false) String consumerNumber,
            @RequestParam(required = false) String complaintId,
            @RequestParam(required = false) String complaintType,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String priority,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        SmeComplaintSearchResponse response = smeComplaintService.searchComplaints(
                keyword,
                customerId,
                consumerNumber,
                complaintId,
                complaintType,
                status,
                priority,
                startDate,
                endDate,
                page,
                size
        );

        return ResponseEntity.ok(response);
    }

    @PatchMapping("/{complaintId}/status")
    public ResponseEntity<SmeUpdateComplaintStatusResponse> updateComplaintStatus(
            @PathVariable String complaintId,
            @RequestBody SmeUpdateComplaintStatusRequest request) {

        SmeUpdateComplaintStatusResponse response =
                smeComplaintService.updateComplaintStatus(complaintId, request);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/export/csv")
    public ResponseEntity<String> exportComplaintsCsv(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Long customerId,
            @RequestParam(required = false) String consumerNumber,
            @RequestParam(required = false) String complaintId,
            @RequestParam(required = false) String complaintType,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String priority,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate) {

        String csv = smeComplaintService.exportComplaintsCsv(
                keyword,
                customerId,
                consumerNumber,
                complaintId,
                complaintType,
                status,
                priority,
                startDate,
                endDate
        );

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=sme-complaints.csv")
                .contentType(MediaType.TEXT_PLAIN)
                .body(csv);
    }
}