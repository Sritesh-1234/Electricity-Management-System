package com.voltix.payment.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.voltix.payment.dto.customer.PaymentProcessRequest;
import com.voltix.payment.dto.customer.PaymentProcessResponse;
import com.voltix.payment.dto.customer.PaymentSummaryBillResponse;
import com.voltix.payment.dto.customer.PaymentSummaryRequest;
import com.voltix.payment.dto.customer.PaymentSummaryResponse;
import com.voltix.payment.entity.Payment;
import com.voltix.payment.entity.PaymentBill;
import com.voltix.payment.entity.PaymentMethod;
import com.voltix.payment.entity.PaymentStatusType;
import com.voltix.payment.exception.BadRequestException;
import com.voltix.payment.exception.ResourceNotFoundException;
import com.voltix.payment.feign.AdminServiceClient;
import com.voltix.payment.repository.PaymentBillRepository;
import com.voltix.payment.repository.PaymentRepository;

@Service
public class CustomerPaymentService {

    private final PaymentRepository paymentRepository;
    private final PaymentBillRepository paymentBillRepository;
    private final AdminServiceClient adminServiceClient;

    public CustomerPaymentService(PaymentRepository paymentRepository,
                                  PaymentBillRepository paymentBillRepository,
                                  AdminServiceClient adminServiceClient) {
        this.paymentRepository = paymentRepository;
        this.paymentBillRepository = paymentBillRepository;
        this.adminServiceClient = adminServiceClient;
    }

    public PaymentSummaryResponse generatePaymentSummary(PaymentSummaryRequest request) {

        validatePaymentSummaryRequest(request);

        AdminServiceClient.CustomerInfoResponse loggedInCustomer = getLoggedInCustomer();

        PaymentMethod paymentMethod = parsePaymentMethod(request.getPaymentMethod());

        List<PaymentSummaryBillResponse> selectedBillResponses = new ArrayList<>();
        BigDecimal totalAmount = BigDecimal.ZERO;

        for (Long billId : request.getBillIds()) {

            if (billId == null) {
                throw new BadRequestException("Bill ID cannot be null.");
            }

            AdminServiceClient.BillInfoResponse bill;
            try {
                bill = adminServiceClient.getBillById(billId);
            } catch (Exception e) {
                throw new ResourceNotFoundException("Bill not found: " + billId);
            }

            if (bill == null) {
                throw new ResourceNotFoundException("Bill not found: " + billId);
            }

            validateBillOwnershipAndUnpaid(bill, loggedInCustomer);

            BigDecimal payableAmount = bill.getDueAmount();

            LocalDate billDate = bill.getBillDate() != null ? LocalDate.parse(bill.getBillDate()) : null;
            LocalDate dueDate = bill.getDueDate() != null ? LocalDate.parse(bill.getDueDate()) : null;

            selectedBillResponses.add(new PaymentSummaryBillResponse(
                    bill.getBillId(),
                    bill.getConsumerNumber(),
                    billDate,
                    bill.getBillingPeriod(),
                    bill.getBillAmount(),
                    bill.getLateFee(),
                    payableAmount,
                    dueDate,
                    true
            ));

            totalAmount = totalAmount.add(payableAmount);
        }

        return new PaymentSummaryResponse(
                selectedBillResponses,
                totalAmount,
                paymentMethod.name(),
                "Payment summary generated successfully."
        );
    }

    @Transactional
    public PaymentProcessResponse processPayment(PaymentProcessRequest request) {

        validatePaymentProcessRequest(request);

        AdminServiceClient.CustomerInfoResponse loggedInCustomer = getLoggedInCustomer();
        PaymentMethod paymentMethod = parsePaymentMethod(request.getPaymentMethod());

        if (paymentMethod == PaymentMethod.CREDIT_CARD || paymentMethod == PaymentMethod.DEBIT_CARD) {
            validateCardDetails(request);
        }

        List<Long> billNumbers = new ArrayList<>();
        BigDecimal totalAmount = BigDecimal.ZERO;

        for (Long billId : request.getBillIds()) {

            if (billId == null) {
                throw new BadRequestException("Bill ID cannot be null.");
            }

            AdminServiceClient.BillInfoResponse bill;
            try {
                bill = adminServiceClient.getBillById(billId);
            } catch (Exception e) {
                throw new ResourceNotFoundException("Bill not found: " + billId);
            }

            if (bill == null) {
                throw new ResourceNotFoundException("Bill not found: " + billId);
            }

            validateBillOwnershipAndUnpaid(bill, loggedInCustomer);

            billNumbers.add(bill.getBillId());
            totalAmount = totalAmount.add(bill.getDueAmount());
        }

        LocalDateTime now = LocalDateTime.now();

        Payment payment = new Payment(
                generateTransactionId(),
                generateReceiptNumber(),
                loggedInCustomer.getCustomerId(),
                loggedInCustomer.getFullName(),
                totalAmount,
                paymentMethod,
                PaymentStatusType.SUCCESS,
                now,
                resolveTransactionType(paymentMethod)
        );

        Payment savedPayment = paymentRepository.save(payment);

        for (Long billId : billNumbers) {
            paymentBillRepository.save(new PaymentBill(savedPayment, billId));

            // Mark bill as paid in admin-service
            try {
                Map<String, String> paymentInfo = new HashMap<>();
                paymentInfo.put("paymentDate", LocalDate.now().toString());
                paymentInfo.put("modeOfPayment", paymentMethod.name());
                adminServiceClient.markBillAsPaid(billId, paymentInfo);
            } catch (Exception e) {
                // Log error but don't fail payment
            }
        }

        return new PaymentProcessResponse(
                savedPayment.getPaymentId(),
                savedPayment.getTransactionId(),
                savedPayment.getReceiptNumber(),
                savedPayment.getTransactionDate(),
                savedPayment.getTransactionType(),
                billNumbers,
                savedPayment.getTransactionAmount(),
                savedPayment.getTransactionStatus().name(),
                savedPayment.getPaymentMethod().name(),
                "Payment successful."
        );
    }

    private void validatePaymentSummaryRequest(PaymentSummaryRequest request) {

        if (request.getBillIds() == null || request.getBillIds().isEmpty()) {
            throw new BadRequestException("At least one bill must be selected.");
        }

        if (request.getPaymentMethod() == null || request.getPaymentMethod().trim().isEmpty()) {
            throw new BadRequestException("Payment method is required.");
        }
    }

    private void validatePaymentProcessRequest(PaymentProcessRequest request) {

        if (request.getBillIds() == null || request.getBillIds().isEmpty()) {
            throw new BadRequestException("At least one bill must be selected.");
        }

        if (request.getPaymentMethod() == null || request.getPaymentMethod().trim().isEmpty()) {
            throw new BadRequestException("Payment method is required.");
        }
    }

    private void validateBillOwnershipAndUnpaid(AdminServiceClient.BillInfoResponse bill,
                                                 AdminServiceClient.CustomerInfoResponse loggedInCustomer) {
        if (bill.getCustomerId() != null && !bill.getCustomerId().equals(loggedInCustomer.getCustomerId())) {
            throw new BadRequestException("Selected bill does not belong to logged-in customer.");
        }

        if ("PAID".equals(bill.getPaymentStatus())) {
            throw new BadRequestException("Already paid bill cannot be selected for payment. Bill ID: " + bill.getBillId());
        }
    }

    private void validateCardDetails(PaymentProcessRequest request) {

        if (request.getCardNumber() == null || !request.getCardNumber().matches("\\d{16}")) {
            throw new BadRequestException("Invalid card number. Card number must be 16 digits.");
        }

        if (request.getCvv() == null || !request.getCvv().matches("\\d{3,4}")) {
            throw new BadRequestException("Invalid CVV.");
        }

        if (request.getCardholderName() == null || request.getCardholderName().trim().isEmpty()) {
            throw new BadRequestException("Cardholder name is required.");
        }

        if (request.getExpiryDate() == null || request.getExpiryDate().trim().isEmpty()) {
            throw new BadRequestException("Expiry date is required.");
        }

        try {
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MM/yy");
            YearMonth expiry = YearMonth.parse(request.getExpiryDate(), formatter);
            YearMonth current = YearMonth.now();

            if (expiry.isBefore(current)) {
                throw new BadRequestException("Card expired.");
            }

        } catch (BadRequestException e) {
            throw e;
        } catch (Exception e) {
            throw new BadRequestException("Invalid expiry date format. Use MM/yy.");
        }
    }

    private PaymentMethod parsePaymentMethod(String paymentMethod) {
        try {
            return PaymentMethod.valueOf(paymentMethod.toUpperCase());
        } catch (Exception e) {
            throw new BadRequestException("Invalid payment method. Allowed values are CREDIT_CARD, DEBIT_CARD, NET_BANKING, UPI.");
        }
    }

    private AdminServiceClient.CustomerInfoResponse getLoggedInCustomer() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();

        AdminServiceClient.CustomerInfoResponse customer;
        try {
            customer = adminServiceClient.getCustomerByUsername(username);
        } catch (Exception e) {
            throw new ResourceNotFoundException("Logged-in user not found.");
        }

        if (customer == null) {
            throw new ResourceNotFoundException("Customer profile not found.");
        }

        return customer;
    }

    private String generateTransactionId() {
        return "TXN-" + UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase();
    }

    private String generateReceiptNumber() {
        return "REC-" + UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase();
    }

    private String resolveTransactionType(PaymentMethod paymentMethod) {

        if (paymentMethod == PaymentMethod.CREDIT_CARD) {
            return "CREDIT";
        }

        if (paymentMethod == PaymentMethod.DEBIT_CARD) {
            return "DEBIT";
        }

        if (paymentMethod == PaymentMethod.UPI) {
            return "UPI";
        }

        return "NET_BANKING";
    }
}