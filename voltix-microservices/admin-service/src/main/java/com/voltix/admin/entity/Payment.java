
package com.voltix.admin.entity;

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

    @ManyToOne
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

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

    public Payment(String transactionId, String receiptNumber, Customer customer,
                   BigDecimal transactionAmount, PaymentMethod paymentMethod,
                   PaymentStatusType transactionStatus, LocalDateTime transactionDate,
                   String transactionType) {
        this.transactionId = transactionId;
        this.receiptNumber = receiptNumber;
        this.customer = customer;
        this.transactionAmount = transactionAmount;
        this.paymentMethod = paymentMethod;
        this.transactionStatus = transactionStatus;
        this.transactionDate = transactionDate;
        this.transactionType = transactionType;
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

    public Customer getCustomer() {
        return customer;
    }

    public BigDecimal getTransactionAmount() {
        return transactionAmount;
    }

    public PaymentMethod getPaymentMethod() {
        return paymentMethod;
    }

    public PaymentStatusType getTransactionStatus() {
        return transactionStatus;
    }

    public LocalDateTime getTransactionDate() {
        return transactionDate;
    }

    public String getTransactionType() {
        return transactionType;
    }

    public void setPaymentId(Long paymentId) {
        this.paymentId = paymentId;
    }

    public void setTransactionId(String transactionId) {
        this.transactionId = transactionId;
    }

    public void setReceiptNumber(String receiptNumber) {
        this.receiptNumber = receiptNumber;
    }

    public void setCustomer(Customer customer) {
        this.customer = customer;
    }

    public void setTransactionAmount(BigDecimal transactionAmount) {
        this.transactionAmount = transactionAmount;
    }

    public void setPaymentMethod(PaymentMethod paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    public void setTransactionStatus(PaymentStatusType transactionStatus) {
        this.transactionStatus = transactionStatus;
    }

    public void setTransactionDate(LocalDateTime transactionDate) {
        this.transactionDate = transactionDate;
    }

    public void setTransactionType(String transactionType) {
        this.transactionType = transactionType;
    }
}