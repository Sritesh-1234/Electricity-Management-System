

package com.voltix.customer.dto.customer;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class PaymentProcessResponse {

    private Long paymentId;
    private String transactionId;
    private String receiptNumber;
    private LocalDateTime transactionDate;
    private String transactionType;
    private List<Long> billNumbers;
    private BigDecimal transactionAmount;
    private String transactionStatus;
    private String paymentMethod;
    private String message;

    public PaymentProcessResponse() {
    }

    public PaymentProcessResponse(Long paymentId, String transactionId, String receiptNumber,
                                  LocalDateTime transactionDate, String transactionType,
                                  List<Long> billNumbers, BigDecimal transactionAmount,
                                  String transactionStatus, String paymentMethod, String message) {
        this.paymentId = paymentId;
        this.transactionId = transactionId;
        this.receiptNumber = receiptNumber;
        this.transactionDate = transactionDate;
        this.transactionType = transactionType;
        this.billNumbers = billNumbers;
        this.transactionAmount = transactionAmount;
        this.transactionStatus = transactionStatus;
        this.paymentMethod = paymentMethod;
        this.message = message;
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

    public LocalDateTime getTransactionDate() {
        return transactionDate;
    }

    public String getTransactionType() {
        return transactionType;
    }

    public List<Long> getBillNumbers() {
        return billNumbers;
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

    public String getMessage() {
        return message;
    }
}