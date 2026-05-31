package com.voltix.payment.service;

import java.util.List;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.voltix.payment.entity.Payment;
import com.voltix.payment.entity.PaymentBill;
import com.voltix.payment.exception.BadRequestException;
import com.voltix.payment.exception.ResourceNotFoundException;
import com.voltix.payment.feign.AdminServiceClient;
import com.voltix.payment.repository.PaymentBillRepository;
import com.voltix.payment.repository.PaymentRepository;

@Service
public class CustomerReceiptService {

    private final PaymentRepository paymentRepository;
    private final PaymentBillRepository paymentBillRepository;
    private final AdminServiceClient adminServiceClient;
    private final PdfGeneratorService pdfGeneratorService;

    public CustomerReceiptService(PaymentRepository paymentRepository,
                                  PaymentBillRepository paymentBillRepository,
                                  AdminServiceClient adminServiceClient,
                                  PdfGeneratorService pdfGeneratorService) {
        this.paymentRepository = paymentRepository;
        this.paymentBillRepository = paymentBillRepository;
        this.adminServiceClient = adminServiceClient;
        this.pdfGeneratorService = pdfGeneratorService;
    }

    public byte[] downloadReceiptPdf(String transactionId) {

        if (transactionId == null || transactionId.trim().isEmpty()) {
            throw new BadRequestException("Transaction ID is required.");
        }

        AdminServiceClient.CustomerInfoResponse loggedInCustomer = getLoggedInCustomer();

        Payment payment = paymentRepository.findByTransactionId(transactionId.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Receipt not found for the given Transaction ID."));

        if (!payment.getCustomerId().equals(loggedInCustomer.getCustomerId())) {
            throw new BadRequestException("This receipt does not belong to logged-in customer.");
        }

        List<PaymentBill> paymentBills = paymentBillRepository.findByPayment(payment);

        if (paymentBills.isEmpty()) {
            throw new ResourceNotFoundException("No paid bills found for this transaction.");
        }

        return pdfGeneratorService.generateReceiptPdf(payment, paymentBills, loggedInCustomer);
    }

    private AdminServiceClient.CustomerInfoResponse getLoggedInCustomer() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();

        try {
            AdminServiceClient.CustomerInfoResponse customer = adminServiceClient.getCustomerByUsername(username);
            if (customer == null) {
                throw new ResourceNotFoundException("Customer profile not found.");
            }
            return customer;
        } catch (ResourceNotFoundException e) {
            throw e;
        } catch (Exception e) {
            throw new ResourceNotFoundException("Logged-in user not found.");
        }
    }
}