package com.voltix.payment.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.voltix.payment.dto.customer.InvoiceBillItemResponse;
import com.voltix.payment.dto.customer.InvoiceResponse;
import com.voltix.payment.entity.Payment;
import com.voltix.payment.entity.PaymentBill;
import com.voltix.payment.exception.BadRequestException;
import com.voltix.payment.exception.ResourceNotFoundException;
import com.voltix.payment.feign.AdminServiceClient;
import com.voltix.payment.repository.PaymentBillRepository;
import com.voltix.payment.repository.PaymentRepository;

@Service
public class CustomerInvoiceService {

    private final PaymentRepository paymentRepository;
    private final PaymentBillRepository paymentBillRepository;
    private final AdminServiceClient adminServiceClient;
    private final PdfGeneratorService pdfGeneratorService;

    public CustomerInvoiceService(PaymentRepository paymentRepository,
                                  PaymentBillRepository paymentBillRepository,
                                  AdminServiceClient adminServiceClient,
                                  PdfGeneratorService pdfGeneratorService) {
        this.paymentRepository = paymentRepository;
        this.paymentBillRepository = paymentBillRepository;
        this.adminServiceClient = adminServiceClient;
        this.pdfGeneratorService = pdfGeneratorService;
    }

    public InvoiceResponse getInvoiceByTransactionId(String transactionId) {

        if (transactionId == null || transactionId.trim().isEmpty()) {
            throw new BadRequestException("Transaction ID is required.");
        }

        AdminServiceClient.CustomerInfoResponse loggedInCustomer = getLoggedInCustomer();

        Payment payment = paymentRepository.findByTransactionId(transactionId.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Invoice not found for the given Transaction ID."));

        validatePaymentOwnership(payment, loggedInCustomer);

        List<PaymentBill> paymentBills = paymentBillRepository.findByPayment(payment);

        List<InvoiceBillItemResponse> billItems = paymentBills.stream()
                .map(paymentBill -> {
                    try {
                        AdminServiceClient.BillInfoResponse bill = adminServiceClient.getBillById(paymentBill.getBillId());
                        return mapToInvoiceBillItem(bill);
                    } catch (Exception e) {
                        return new InvoiceBillItemResponse(
                                paymentBill.getBillId(), "-", "-", null, null,
                                java.math.BigDecimal.ZERO, java.math.BigDecimal.ZERO, java.math.BigDecimal.ZERO
                        );
                    }
                })
                .collect(Collectors.toList());

        return new InvoiceResponse(
                generateInvoiceNumber(payment),
                payment.getPaymentId(),
                payment.getTransactionId(),
                payment.getReceiptNumber(),
                loggedInCustomer.getCustomerId(),
                loggedInCustomer.getFullName(),
                loggedInCustomer.getEmail(),
                loggedInCustomer.getMobileNumber(),
                loggedInCustomer.getAddress(),
                payment.getTransactionDate(),
                payment.getTransactionType(),
                payment.getTransactionAmount(),
                payment.getTransactionStatus().name(),
                payment.getPaymentMethod().name(),
                billItems
        );
    }

    public byte[] downloadInvoicePdf(String transactionId) {

        if (transactionId == null || transactionId.trim().isEmpty()) {
            throw new BadRequestException("Transaction ID is required.");
        }

        AdminServiceClient.CustomerInfoResponse loggedInCustomer = getLoggedInCustomer();

        Payment payment = paymentRepository.findByTransactionId(transactionId.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Invoice not found for the given Transaction ID."));

        validatePaymentOwnership(payment, loggedInCustomer);

        List<PaymentBill> paymentBills = paymentBillRepository.findByPayment(payment);

        if (paymentBills.isEmpty()) {
            throw new ResourceNotFoundException("No paid bills found for this transaction.");
        }

        return pdfGeneratorService.generateInvoicePdf(payment, paymentBills, loggedInCustomer);
    }

    private void validatePaymentOwnership(Payment payment, AdminServiceClient.CustomerInfoResponse loggedInCustomer) {
        if (!payment.getCustomerId().equals(loggedInCustomer.getCustomerId())) {
            throw new BadRequestException("This invoice does not belong to logged-in customer.");
        }
    }

    private InvoiceBillItemResponse mapToInvoiceBillItem(AdminServiceClient.BillInfoResponse bill) {
        java.time.LocalDate billDate = bill.getBillDate() != null ? java.time.LocalDate.parse(bill.getBillDate()) : null;
        java.time.LocalDate dueDate = bill.getDueDate() != null ? java.time.LocalDate.parse(bill.getDueDate()) : null;

        return new InvoiceBillItemResponse(
                bill.getBillId(),
                bill.getConsumerNumber(),
                bill.getBillingPeriod(),
                billDate,
                dueDate,
                bill.getBillAmount(),
                bill.getLateFee(),
                bill.getDueAmount()
        );
    }

    private String generateInvoiceNumber(Payment payment) {
        return "INV-" + payment.getPaymentId() + "-" + payment.getReceiptNumber();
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