

package com.voltix.customer.dto.customer;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class InvoiceResponse {

    private String invoiceNumber;
    private Long paymentId;
    private String transactionId;
    private String receiptNumber;

    private Long customerId;
    private String customerName;
    private String customerEmail;
    private String customerMobile;
    private String billingAddress;

    private LocalDateTime transactionDate;
    private String transactionType;
    private BigDecimal transactionAmount;
    private String transactionStatus;
    private String paymentMethod;

    private List<InvoiceBillItemResponse> bills;

    public InvoiceResponse() {
    }

    public InvoiceResponse(String invoiceNumber, Long paymentId, String transactionId,
                           String receiptNumber, Long customerId, String customerName,
                           String customerEmail, String customerMobile, String billingAddress,
                           LocalDateTime transactionDate, String transactionType,
                           BigDecimal transactionAmount, String transactionStatus,
                           String paymentMethod, List<InvoiceBillItemResponse> bills) {
        this.invoiceNumber = invoiceNumber;
        this.paymentId = paymentId;
        this.transactionId = transactionId;
        this.receiptNumber = receiptNumber;
        this.customerId = customerId;
        this.customerName = customerName;
        this.customerEmail = customerEmail;
        this.customerMobile = customerMobile;
        this.billingAddress = billingAddress;
        this.transactionDate = transactionDate;
        this.transactionType = transactionType;
        this.transactionAmount = transactionAmount;
        this.transactionStatus = transactionStatus;
        this.paymentMethod = paymentMethod;
        this.bills = bills;
    }

    public String getInvoiceNumber() {
        return invoiceNumber;
    }

    public Long getPaymentId() {
        return paymentId;
    }

    public String getTransactionId() {
        return transactionId;
    }

    public String getReceiptNumber() {
        return receiptNumber;
    }

    public Long getCustomerId() {
        return customerId;
    }

    public String getCustomerName() {
        return customerName;
    }

    public String getCustomerEmail() {
        return customerEmail;
    }

    public String getCustomerMobile() {
        return customerMobile;
    }

    public String getBillingAddress() {
        return billingAddress;
    }

    public LocalDateTime getTransactionDate() {
        return transactionDate;
    }

    public String getTransactionType() {
        return transactionType;
    }

    public BigDecimal getTransactionAmount() {
        return transactionAmount;
    }

    public String getTransactionStatus() {
        return transactionStatus;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public List<InvoiceBillItemResponse> getBills() {
        return bills;
    }
}