

package com.voltix.customer.dto.customer;

import java.math.BigDecimal;
import java.time.LocalDate;

public class CustomerBillHistoryItemResponse {

    private Long billId;
    private String consumerNumber;
    private LocalDate billDate;
    private String billingPeriod;
    private LocalDate dueDate;
    private BigDecimal billAmount;
    private BigDecimal lateFee;
    private BigDecimal dueAmount;
    private String paymentStatus;
    private LocalDate paymentDate;
    private String modeOfPayment;
    private String downloadUrl;
    private String transactionId;

    public CustomerBillHistoryItemResponse(Long long1, String string, String string2, LocalDate localDate, LocalDate localDate2, BigDecimal bigDecimal, BigDecimal bigDecimal2, String string3, LocalDate localDate3, String string4) {
    }

    public CustomerBillHistoryItemResponse(Long billId, String consumerNumber,
                                           LocalDate billDate, String billingPeriod,
                                           LocalDate dueDate, BigDecimal billAmount,
                                           BigDecimal lateFee, BigDecimal dueAmount,
                                           String paymentStatus, LocalDate paymentDate,
                                           String modeOfPayment, String downloadUrl,
                                           String transactionId) {
        this.billId = billId;
        this.consumerNumber = consumerNumber;
        this.billDate = billDate;
        this.billingPeriod = billingPeriod;
        this.dueDate = dueDate;
        this.billAmount = billAmount;
        this.lateFee = lateFee;
        this.dueAmount = dueAmount;
        this.paymentStatus = paymentStatus;
        this.paymentDate = paymentDate;
        this.modeOfPayment = modeOfPayment;
        this.downloadUrl = downloadUrl;
        this.transactionId = transactionId;
    }

    public Long getBillId() {
        return billId;
    }

    public String getConsumerNumber() {
        return consumerNumber;
    }

    public LocalDate getBillDate() {
        return billDate;
    }

    public String getBillingPeriod() {
        return billingPeriod;
    }

    public LocalDate getDueDate() {
        return dueDate;
    }

    public BigDecimal getBillAmount() {
        return billAmount;
    }

    public BigDecimal getLateFee() {
        return lateFee;
    }

    public BigDecimal getDueAmount() {
        return dueAmount;
    }

    public String getPaymentStatus() {
        return paymentStatus;
    }

    public LocalDate getPaymentDate() {
        return paymentDate;
    }

    public String getModeOfPayment() {
        return modeOfPayment;
    }

    public String getDownloadUrl() {
        return downloadUrl;
    }

    public String getTransactionId() {
        return transactionId;
    }
}