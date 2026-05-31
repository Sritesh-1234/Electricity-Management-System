package com.voltix.customer.controller;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.voltix.customer.dto.customer.CustomerBillHistoryResponse;
import com.voltix.customer.dto.customer.CustomerBillListResponse;
import com.voltix.customer.service.CustomerBillService;

@RestController
@RequestMapping("/api/customer/bills")
@CrossOrigin(origins = "http://localhost:4200")
public class CustomerBillController {

    private final CustomerBillService customerBillService;

    public CustomerBillController(CustomerBillService customerBillService) {
        this.customerBillService = customerBillService;
    }

    @GetMapping("/view-pay")
    public ResponseEntity<CustomerBillListResponse> getViewPayBills() {
        CustomerBillListResponse response = customerBillService.getViewPayBills();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/unpaid")
    public ResponseEntity<CustomerBillListResponse> getUnpaidBillsOnly() {
        CustomerBillListResponse response = customerBillService.getUnpaidBillsOnly();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/history")
    public ResponseEntity<CustomerBillHistoryResponse> getBillHistory(
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate,
            @RequestParam(required = false) String paymentStatus,
            @RequestParam(required = false) String sortBy,
            @RequestParam(required = false) String sortDirection) {

        CustomerBillHistoryResponse response = customerBillService.getBillHistory(
                startDate,
                endDate,
                paymentStatus,
                sortBy,
                sortDirection
        );

        return ResponseEntity.ok(response);
    }

    @GetMapping("/{billId}/download")
    public ResponseEntity<byte[]> downloadBillPdf(@PathVariable Long billId) {

        byte[] pdfBytes = customerBillService.downloadBillPdf(billId);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=bill-" + billId + ".pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdfBytes);
    }
}