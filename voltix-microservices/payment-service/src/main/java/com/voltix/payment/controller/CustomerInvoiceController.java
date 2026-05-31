package com.voltix.payment.controller;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.voltix.payment.dto.customer.InvoiceResponse;
import com.voltix.payment.service.CustomerInvoiceService;

@RestController
@RequestMapping("/api/customer/invoices")
@CrossOrigin(origins = "http://localhost:4200")
public class CustomerInvoiceController {

    private final CustomerInvoiceService customerInvoiceService;

    public CustomerInvoiceController(CustomerInvoiceService customerInvoiceService) {
        this.customerInvoiceService = customerInvoiceService;
    }

    @GetMapping("/{transactionId}")
    public ResponseEntity<InvoiceResponse> getInvoiceByTransactionId(
            @PathVariable String transactionId) {

        InvoiceResponse response = customerInvoiceService.getInvoiceByTransactionId(transactionId);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{transactionId}/download")
    public ResponseEntity<byte[]> downloadInvoicePdf(@PathVariable String transactionId) {

        byte[] pdfBytes = customerInvoiceService.downloadInvoicePdf(transactionId);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=invoice-" + transactionId + ".pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdfBytes);
    }
}