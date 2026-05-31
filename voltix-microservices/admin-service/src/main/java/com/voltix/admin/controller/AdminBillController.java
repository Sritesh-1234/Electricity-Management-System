package com.voltix.admin.controller;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.voltix.admin.dto.admin.AddBillRequest;
import com.voltix.admin.dto.admin.AddBillResponse;
import com.voltix.admin.dto.admin.BillDetailResponse;
import com.voltix.admin.dto.admin.BillHistoryResponse;
import com.voltix.admin.dto.admin.BulkBillUploadResponse;
import com.voltix.admin.service.AdminBillService;

@RestController
@RequestMapping("/api/admin/bills")
@CrossOrigin(origins = "http://localhost:4200")
public class AdminBillController {

    private final AdminBillService adminBillService;

    public AdminBillController(AdminBillService adminBillService) {
        this.adminBillService = adminBillService;
    }

    @PostMapping
    public ResponseEntity<AddBillResponse> addBill(@RequestBody AddBillRequest request) {
        AddBillResponse response = adminBillService.addBill(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/bulk-upload")
    public ResponseEntity<BulkBillUploadResponse> bulkUploadBills(
            @RequestParam("file") MultipartFile file) {

        BulkBillUploadResponse response = adminBillService.bulkUploadBills(file);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/history")
    public ResponseEntity<BillHistoryResponse> getBillHistory(
            @RequestParam(required = false) Long customerId,
            @RequestParam(required = false) String consumerNumber,
            @RequestParam(required = false) String billingPeriod,
            @RequestParam(required = false) String paymentStatus,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        BillHistoryResponse response = adminBillService.getBillHistory(
                customerId,
                consumerNumber,
                billingPeriod,
                paymentStatus,
                page,
                size
        );

        return ResponseEntity.ok(response);
    }

    @GetMapping("/history/export/csv")
    public ResponseEntity<String> exportBillHistoryCsv(
            @RequestParam(required = false) Long customerId,
            @RequestParam(required = false) String consumerNumber,
            @RequestParam(required = false) String billingPeriod,
            @RequestParam(required = false) String paymentStatus) {

        String csvData = adminBillService.exportBillHistoryCsv(
                customerId,
                consumerNumber,
                billingPeriod,
                paymentStatus
        );

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=bill-history.csv")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(csvData);
    }

    @GetMapping("/{billId}")
    public ResponseEntity<BillDetailResponse> getBillDetail(@PathVariable Long billId) {
        BillDetailResponse response = adminBillService.getBillDetail(billId);
        return ResponseEntity.ok(response);
    }
}