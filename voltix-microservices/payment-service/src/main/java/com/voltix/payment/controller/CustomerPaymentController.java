
package com.voltix.payment.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.voltix.payment.dto.customer.PaymentProcessRequest;
import com.voltix.payment.dto.customer.PaymentProcessResponse;
import com.voltix.payment.dto.customer.PaymentSummaryRequest;
import com.voltix.payment.dto.customer.PaymentSummaryResponse;
import com.voltix.payment.service.CustomerPaymentService;

@RestController
@RequestMapping("/api/customer/payments")
@CrossOrigin(origins = "http://localhost:4200")
public class CustomerPaymentController {

    private final CustomerPaymentService customerPaymentService;

    public CustomerPaymentController(CustomerPaymentService customerPaymentService) {
        this.customerPaymentService = customerPaymentService;
    }

    @PostMapping("/summary")
    public ResponseEntity<PaymentSummaryResponse> generatePaymentSummary(
            @RequestBody PaymentSummaryRequest request) {

        PaymentSummaryResponse response = customerPaymentService.generatePaymentSummary(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/process")
    public ResponseEntity<PaymentProcessResponse> processPayment(
            @RequestBody PaymentProcessRequest request) {

        PaymentProcessResponse response = customerPaymentService.processPayment(request);
        return ResponseEntity.ok(response);
    }
}