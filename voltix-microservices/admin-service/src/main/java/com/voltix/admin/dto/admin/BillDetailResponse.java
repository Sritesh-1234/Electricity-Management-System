
package com.voltix.admin.dto.admin;

import java.math.BigDecimal;
import java.time.LocalDate;

public class BillDetailResponse {

    private Long billId;
    private String consumerNumber;
    private Long customerId;
    private String customerName;
    private String contactEmail;
    private String contactMobile;
    private String customerType;
    private String connectionType;
    private String connectionStatus;
    private String billingPeriod;
    private LocalDate billDate;
    private LocalDate dueDate;
    private LocalDate disconnectionDate;
    private BigDecimal billAmount;
    private BigDecimal lateFee;
    private BigDecimal dueAmount;
    private String paymentStatus;
    private LocalDate paymentDate;
    private String modeOfPayment;

    public BillDetailResponse() {
    }

    public BillDetailResponse(Long billId, String consumerNumber, Long customerId,
                              String customerName, String contactEmail, String contactMobile,
                              String customerType, String connectionType, String connectionStatus,
                              String billingPeriod, LocalDate billDate, LocalDate dueDate,
                              LocalDate disconnectionDate, BigDecimal billAmount,
                              BigDecimal lateFee, BigDecimal dueAmount, String paymentStatus,
                              LocalDate paymentDate, String modeOfPayment) {
        this.billId = billId;
        this.consumerNumber = consumerNumber;
        this.customerId = customerId;
        this.customerName = customerName;
        this.contactEmail = contactEmail;
        this.contactMobile = contactMobile;
        this.customerType = customerType;
        this.connectionType = connectionType;
        this.connectionStatus = connectionStatus;
        this.billingPeriod = billingPeriod;
        this.billDate = billDate;
        this.dueDate = dueDate;
        this.disconnectionDate = disconnectionDate;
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

    public String getContactEmail() {
        return contactEmail;
    }

    public String getContactMobile() {
        return contactMobile;
    }

    public String getCustomerType() {
        return customerType;
    }

    public String getConnectionType() {
        return connectionType;
    }

    public String getConnectionStatus() {
        return connectionStatus;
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
