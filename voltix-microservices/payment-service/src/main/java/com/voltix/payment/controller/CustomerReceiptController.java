
package com.voltix.payment.controller;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.voltix.payment.service.CustomerReceiptService;

@RestController
@RequestMapping("/api/customer/receipts")
@CrossOrigin(origins = "http://localhost:4200")
public class CustomerReceiptController {

    private final CustomerReceiptService customerReceiptService;

    public CustomerReceiptController(CustomerReceiptService customerReceiptService) {
        this.customerReceiptService = customerReceiptService;
    }

    @GetMapping("/{transactionId}/download")
    public ResponseEntity<byte[]> downloadReceiptPdf(@PathVariable String transactionId) {

        byte[] pdfBytes = customerReceiptService.downloadReceiptPdf(transactionId);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=receipt-" + transactionId + ".pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdfBytes);
    }
}
