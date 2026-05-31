
package com.voltix.customer.dto.customer;

import java.math.BigDecimal;
import java.time.LocalDate;

public class CustomerBillViewResponse {

    private Long billNumber;
    private String consumerNumber;
    private String paymentStatus;
    private String connectionType;
    private String connectionStatus;
    private String mobileNumber;
    private String billingPeriod;
    private LocalDate billDate;
    private LocalDate dueDate;
    private LocalDate disconnectionDate;
    private BigDecimal dueAmount;
    private BigDecimal payableAmount;

    public CustomerBillViewResponse() {
    }

    public CustomerBillViewResponse(Long billNumber, String consumerNumber, String paymentStatus,
                                    String connectionType, String connectionStatus, String mobileNumber,
                                    String billingPeriod, LocalDate billDate, LocalDate dueDate,
                                    LocalDate disconnectionDate, BigDecimal dueAmount,
                                    BigDecimal payableAmount) {
        this.billNumber = billNumber;
        this.consumerNumber = consumerNumber;
        this.paymentStatus = paymentStatus;
        this.connectionType = connectionType;
        this.connectionStatus = connectionStatus;
        this.mobileNumber = mobileNumber;
        this.billingPeriod = billingPeriod;
        this.billDate = billDate;
        this.dueDate = dueDate;
        this.disconnectionDate = disconnectionDate;
        this.dueAmount = dueAmount;
        this.payableAmount = payableAmount;
    }

    public Long getBillNumber() {
        return billNumber;
    }

    public String getConsumerNumber() {
        return consumerNumber;
    }

    public String getPaymentStatus() {
        return paymentStatus;
    }

    public String getConnectionType() {
        return connectionType;
    }

    public String getConnectionStatus() {
        return connectionStatus;
    }

    public String getMobileNumber() {
        return mobileNumber;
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

    public LocalDate getDisconnectionDate() {
        return disconnectionDate;
    }

    public BigDecimal getDueAmount() {
        return dueAmount;
    }

    public BigDecimal getPayableAmount() {
        return payableAmount;
    }
}