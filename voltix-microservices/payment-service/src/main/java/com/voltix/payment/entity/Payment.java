package com.voltix.payment.entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import jakarta.persistence.*;

@Entity
@Table(name = "payments")
public class Payment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long paymentId;

    @Column(nullable = false, unique = true, length = 50)
    private String transactionId;

    @Column(nullable = false, unique = true, length = 50)
    private String receiptNumber;

    @Column(nullable = false)
    private Long customerId;

    @Column(length = 100)
    private String customerName;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal transactionAmount;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private PaymentMethod paymentMethod;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private PaymentStatusType transactionStatus;

    @Column(nullable = false)
    private LocalDateTime transactionDate;

    @Column(length = 20)
    private String transactionType;

    public Payment() {
    }

    public Payment(String transactionId, String receiptNumber, Long customerId, String customerName,
                   BigDecimal transactionAmount, PaymentMethod paymentMethod,
                   PaymentStatusType transactionStatus, LocalDateTime transactionDate,
                   String transactionType) {
        this.transactionId = transactionId;
        this.receiptNumber = receiptNumber;
        this.customerId = customerId;
        this.customerName = customerName;
        this.transactionAmount = transactionAmount;
        this.paymentMethod = paymentMethod;
        this.transactionStatus = transactionStatus;
        this.transactionDate = transactionDate;
        this.transactionType = transactionType;
    }

    public Long getPaymentId() { return paymentId; }
    public void setPaymentId(Long paymentId) { this.paymentId = paymentId; }
    public String getTransactionId() { return transactionId; }
    public void setTransactionId(String transactionId) { this.transactionId = transactionId; }
    public String getReceiptNumber() { return receiptNumber; }
    public void setReceiptNumber(String receiptNumber) { this.receiptNumber = receiptNumber; }
    public Long getCustomerId() { return customerId; }
    public void setCustomerId(Long customerId) { this.customerId = customerId; }
    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }
    public BigDecimal getTransactionAmount() { return transactionAmount; }
    public void setTransactionAmount(BigDecimal transactionAmount) { this.transactionAmount = transactionAmount; }
    public PaymentMethod getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(PaymentMethod paymentMethod) { this.paymentMethod = paymentMethod; }
    public PaymentStatusType getTransactionStatus() { return transactionStatus; }
    public void setTransactionStatus(PaymentStatusType transactionStatus) { this.transactionStatus = transactionStatus; }
    public LocalDateTime getTransactionDate() { return transactionDate; }
    public void setTransactionDate(LocalDateTime transactionDate) { this.transactionDate = transactionDate; }
    public String getTransactionType() { return transactionType; }
    public void setTransactionType(String transactionType) { this.transactionType = transactionType; }
}