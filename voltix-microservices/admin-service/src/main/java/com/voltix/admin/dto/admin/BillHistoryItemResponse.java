
package com.voltix.admin.dto.admin;

import java.math.BigDecimal;
import java.time.LocalDate;

public class BillHistoryItemResponse {

    private Long billId;
    private String consumerNumber;
    private Long customerId;
    private String customerName;
    private String billingPeriod;
    private LocalDate billDate;
    private LocalDate dueDate;
    private BigDecimal billAmount;
    private BigDecimal lateFee;
    private BigDecimal dueAmount;
    private String paymentStatus;
    private LocalDate paymentDate;
    private String modeOfPayment;

    public BillHistoryItemResponse() {
    }

    public BillHistoryItemResponse(Long billId, String consumerNumber, Long customerId,
                                   String customerName, String billingPeriod, LocalDate billDate,
                                   LocalDate dueDate, BigDecimal billAmount, BigDecimal lateFee,
                                   BigDecimal dueAmount, String paymentStatus,
                                   LocalDate paymentDate, String modeOfPayment) {
        this.billId = billId;
        this.consumerNumber = consumerNumber;
        this.customerId = customerId;
        this.customerName = customerName;
        this.billingPeriod = billingPeriod;
        this.billDate = billDate;
        this.dueDate = dueDate;
        this.billAmount = billAmount;
        this.lateFee = lateFee;
        this.dueAmount = dueAmount;
        this.paymentStatus = paymentStatus;
        this.paymentDate = paymentDate;
        this.modeOfPayment = modeOfPayment;
    }

    public Long getBillId() {
        return billId;
    }

    public String getConsumerNumber() {
        return consumerNumber;
    }

    public Long getCustomerId() {
        return customerId;
    }

    public String getCustomerName() {
        return customerName;
    }

    public String getBillingPeriod() {
        return billingPeriod;
    }

    public LocalDate getBillDate() {
        return billDate;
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
}
