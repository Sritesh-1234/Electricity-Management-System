

package com.voltix.customer.dto.customer;

import java.math.BigDecimal;
import java.time.LocalDate;

public class InvoiceBillItemResponse {

    private Long billNumber;
    private String consumerNumber;
    private String billingPeriod;
    private LocalDate billDate;
    private LocalDate dueDate;
    private BigDecimal billAmount;
    private BigDecimal lateFee;
    private BigDecimal paidAmount;

    public InvoiceBillItemResponse() {
    }

    public InvoiceBillItemResponse(Long billNumber, String consumerNumber,
                                   String billingPeriod, LocalDate billDate,
                                   LocalDate dueDate, BigDecimal billAmount,
                                   BigDecimal lateFee, BigDecimal paidAmount) {
        this.billNumber = billNumber;
        this.consumerNumber = consumerNumber;
        this.billingPeriod = billingPeriod;
        this.billDate = billDate;
        this.dueDate = dueDate;
        this.billAmount = billAmount;
        this.lateFee = lateFee;
        this.paidAmount = paidAmount;
    }

    public Long getBillNumber() {
        return billNumber;
    }

    public String getConsumerNumber() {
        return consumerNumber;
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

    public BigDecimal getPaidAmount() {
        return paidAmount;
    }
}