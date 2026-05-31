

package com.voltix.admin.dto.admin;

import java.math.BigDecimal;
import java.time.LocalDate;

public class AddBillRequest {

    private String consumerNumber;
    private String billingPeriod;
    private String paymentStatus;

    private LocalDate billDate;
    private LocalDate dueDate;
    private LocalDate disconnectionDate;

    private BigDecimal previousReading;
    private BigDecimal currentReading;

    private BigDecimal serviceCharges;
    private BigDecimal fixedCharges;
    private BigDecimal otherCharges;
    private BigDecimal lateFee;

    public AddBillRequest() {
    }

    public String getConsumerNumber() {
        return consumerNumber;
    }

    public String getBillingPeriod() {
        return billingPeriod;
    }

    public String getPaymentStatus() {
        return paymentStatus;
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

    public BigDecimal getPreviousReading() {
        return previousReading;
    }

    public BigDecimal getCurrentReading() {
        return currentReading;
    }

    public BigDecimal getServiceCharges() {
        return serviceCharges;
    }

    public BigDecimal getFixedCharges() {
        return fixedCharges;
    }

    public BigDecimal getOtherCharges() {
        return otherCharges;
    }

    public BigDecimal getLateFee() {
        return lateFee;
    }

    public void setConsumerNumber(String consumerNumber) {
        this.consumerNumber = consumerNumber;
    }

    public void setBillingPeriod(String billingPeriod) {
        this.billingPeriod = billingPeriod;
    }

    public void setPaymentStatus(String paymentStatus) {
        this.paymentStatus = paymentStatus;
    }

    public void setBillDate(LocalDate billDate) {
        this.billDate = billDate;
    }

    public void setDueDate(LocalDate dueDate) {
        this.dueDate = dueDate;
    }

    public void setDisconnectionDate(LocalDate disconnectionDate) {
        this.disconnectionDate = disconnectionDate;
    }

    public void setPreviousReading(BigDecimal previousReading) {
        this.previousReading = previousReading;
    }

    public void setCurrentReading(BigDecimal currentReading) {
        this.currentReading = currentReading;
    }

    public void setServiceCharges(BigDecimal serviceCharges) {
        this.serviceCharges = serviceCharges;
    }

    public void setFixedCharges(BigDecimal fixedCharges) {
        this.fixedCharges = fixedCharges;
    }

    public void setOtherCharges(BigDecimal otherCharges) {
        this.otherCharges = otherCharges;
    }

    public void setLateFee(BigDecimal lateFee) {
        this.lateFee = lateFee;
    }
}