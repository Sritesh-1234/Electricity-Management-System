
package com.voltix.customer.dto.customer;

import java.math.BigDecimal;
import java.time.LocalDate;

public class PaymentSummaryBillResponse {

    private Long billId;
    private String consumerNumber;
    private LocalDate billDate;
    private String billingPeriod;
    private BigDecimal billAmount;
    private BigDecimal lateFee;
    private BigDecimal payableAmount;
    private LocalDate dueDate;
    private boolean selected;

    public PaymentSummaryBillResponse() {
    }

    public PaymentSummaryBillResponse(Long billId, String consumerNumber,
                                      LocalDate billDate, String billingPeriod,
                                      BigDecimal billAmount, BigDecimal lateFee,
                                      BigDecimal payableAmount, LocalDate dueDate,
                                      boolean selected) {
        this.billId = billId;
        this.consumerNumber = consumerNumber;
        this.billDate = billDate;
        this.billingPeriod = billingPeriod;
        this.billAmount = billAmount;
        this.lateFee = lateFee;
        this.payableAmount = payableAmount;
        this.dueDate = dueDate;
        this.selected = selected;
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

    public BigDecimal getBillAmount() {
        return billAmount;
    }

    public BigDecimal getLateFee() {
        return lateFee;
    }

    public BigDecimal getPayableAmount() {
        return payableAmount;
    }

    public LocalDate getDueDate() {
        return dueDate;
    }

    public boolean isSelected() {
        return selected;
    }
}