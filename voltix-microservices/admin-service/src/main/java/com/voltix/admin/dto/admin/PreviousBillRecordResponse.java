

package com.voltix.admin.dto.admin;

import java.math.BigDecimal;

public class PreviousBillRecordResponse {

    private String consumerNumber;
    private String previousBillingPeriod;
    private BigDecimal previousReading;
    private BigDecimal previousBillAmount;
    private BigDecimal previousDueAmount;
    private String previousPaymentStatus;
    private String message;

    public PreviousBillRecordResponse() {
    }

    public PreviousBillRecordResponse(String consumerNumber,
                                      String previousBillingPeriod,
                                      BigDecimal previousReading,
                                      BigDecimal previousBillAmount,
                                      BigDecimal previousDueAmount,
                                      String previousPaymentStatus,
                                      String message) {
        this.consumerNumber = consumerNumber;
        this.previousBillingPeriod = previousBillingPeriod;
        this.previousReading = previousReading;
        this.previousBillAmount = previousBillAmount;
        this.previousDueAmount = previousDueAmount;
        this.previousPaymentStatus = previousPaymentStatus;
        this.message = message;
    }

    public String getConsumerNumber() {
        return consumerNumber;
    }

    public String getPreviousBillingPeriod() {
        return previousBillingPeriod;
    }

    public BigDecimal getPreviousReading() {
        return previousReading;
    }

    public BigDecimal getPreviousBillAmount() {
        return previousBillAmount;
    }

    public BigDecimal getPreviousDueAmount() {
        return previousDueAmount;
    }

    public String getPreviousPaymentStatus() {
        return previousPaymentStatus;
    }

    public String getMessage() {
        return message;
    }
}
