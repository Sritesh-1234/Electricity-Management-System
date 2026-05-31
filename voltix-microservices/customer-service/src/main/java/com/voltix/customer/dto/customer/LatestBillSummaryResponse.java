

package com.voltix.customer.dto.customer;

import java.math.BigDecimal;
import java.time.LocalDate;

public class LatestBillSummaryResponse {

    private Long billId;
    private String consumerNumber;
    private String billingPeriod;
    private LocalDate dueDate;
    private BigDecimal amountDue;
    private String paymentStatus;
    private boolean payNowVisible;

    public LatestBillSummaryResponse() {
    }

    public LatestBillSummaryResponse(Long billId, String consumerNumber,
                                     String billingPeriod, LocalDate dueDate,
                                     BigDecimal amountDue, String paymentStatus,
                                     boolean payNowVisible) {
        this.billId = billId;
        this.consumerNumber = consumerNumber;
        this.billingPeriod = billingPeriod;
        this.dueDate = dueDate;
        this.amountDue = amountDue;
        this.paymentStatus = paymentStatus;
        this.payNowVisible = payNowVisible;
    }

    public Long getBillId() {
        return billId;
    }

    public String getConsumerNumber() {
        return consumerNumber;
    }

    public String getBillingPeriod() {
        return billingPeriod;
    }

    public LocalDate getDueDate() {
        return dueDate;
    }

    public BigDecimal getAmountDue() {
        return amountDue;
    }

    public String getPaymentStatus() {
        return paymentStatus;
    }

    public boolean isPayNowVisible() {
        return payNowVisible;
    }
}
