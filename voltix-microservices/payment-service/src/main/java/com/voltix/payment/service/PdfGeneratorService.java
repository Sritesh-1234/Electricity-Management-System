package com.voltix.payment.service;

import java.io.ByteArrayOutputStream;
import java.time.format.DateTimeFormatter;
import java.util.List;

import org.springframework.stereotype.Service;

import com.voltix.payment.entity.Payment;
import com.voltix.payment.entity.PaymentBill;
import com.voltix.payment.feign.AdminServiceClient;

@Service
public class PdfGeneratorService {

    private static final DateTimeFormatter DATE_TIME_FORMATTER =
            DateTimeFormatter.ofPattern("dd-MM-yyyy HH:mm:ss");

    private final AdminServiceClient adminServiceClient;

    public PdfGeneratorService(AdminServiceClient adminServiceClient) {
        this.adminServiceClient = adminServiceClient;
    }

    public byte[] generateInvoicePdf(Payment payment, List<PaymentBill> paymentBills,
                                      AdminServiceClient.CustomerInfoResponse customer) {
        // Simplified - returns a basic text-based PDF representation
        // Full OpenPDF generation is handled by admin-service
        StringBuilder sb = new StringBuilder();
        sb.append("VOLTIX PAYMENT INVOICE\n\n");
        sb.append("Invoice Number: INV-").append(payment.getPaymentId()).append("-").append(payment.getReceiptNumber()).append("\n");
        sb.append("Payment ID: ").append(payment.getPaymentId()).append("\n");
        sb.append("Transaction ID: ").append(payment.getTransactionId()).append("\n");
        sb.append("Receipt Number: ").append(payment.getReceiptNumber()).append("\n");
        sb.append("Transaction Date: ").append(formatDateTime(payment.getTransactionDate())).append("\n");
        sb.append("Payment Method: ").append(payment.getPaymentMethod().name()).append("\n");
        sb.append("Amount: Rs. ").append(payment.getTransactionAmount()).append("\n");
        sb.append("Status: ").append(payment.getTransactionStatus().name()).append("\n\n");
        sb.append("Customer: ").append(customer.getFullName()).append("\n");
        sb.append("Email: ").append(customer.getEmail()).append("\n\n");
        sb.append("Bills:\n");

        for (PaymentBill paymentBill : paymentBills) {
            sb.append("  Bill #").append(paymentBill.getBillId()).append("\n");
        }

        return sb.toString().getBytes();
    }

    public byte[] generateReceiptPdf(Payment payment, List<PaymentBill> paymentBills,
                                      AdminServiceClient.CustomerInfoResponse customer) {
        StringBuilder sb = new StringBuilder();
        sb.append("VOLTIX PAYMENT RECEIPT\n\n");
        sb.append("Receipt Number: ").append(payment.getReceiptNumber()).append("\n");
        sb.append("Payment ID: ").append(payment.getPaymentId()).append("\n");
        sb.append("Transaction ID: ").append(payment.getTransactionId()).append("\n");
        sb.append("Customer: ").append(customer.getFullName()).append("\n");
        sb.append("Email: ").append(customer.getEmail()).append("\n");
        sb.append("Transaction Date: ").append(formatDateTime(payment.getTransactionDate())).append("\n");
        sb.append("Payment Method: ").append(payment.getPaymentMethod().name()).append("\n");
        sb.append("Amount: Rs. ").append(payment.getTransactionAmount()).append("\n");
        sb.append("Status: ").append(payment.getTransactionStatus().name()).append("\n\n");
        sb.append("Bill Numbers: ");

        for (int i = 0; i < paymentBills.size(); i++) {
            sb.append(paymentBills.get(i).getBillId());
            if (i < paymentBills.size() - 1) {
                sb.append(", ");
            }
        }

        return sb.toString().getBytes();
    }

    private String formatDateTime(java.time.LocalDateTime dateTime) {
        if (dateTime == null) {
            return "-";
        }
        return dateTime.format(DATE_TIME_FORMATTER);
    }
}