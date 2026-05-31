
package com.voltix.admin.dto.admin;

import java.math.BigDecimal;
import java.time.LocalDate;

public class AddBillResponse {

    private Long billId;
    private String consumerNumber;

    private Long customerId;
    private String customerDisplayId;
    private String customerName;
    private String customerType;
    private String address;

    private String billingPeriod;
    private String paymentStatus;

    private LocalDate billDate;
    private LocalDate dueDate;
    private LocalDate disconnectionDate;

    private BigDecimal previousReading;
    private BigDecimal currentReading;
    private BigDecimal unitsConsumed;
    private BigDecimal ratePerUnit;
    private BigDecimal energyCharges;

    private BigDecimal serviceCharges;
    private BigDecimal fixedCharges;
    private BigDecimal otherCharges;
    private BigDecimal lateFee;

    private BigDecimal billAmount;
    private BigDecimal dueAmount;

    private String message;

    public AddBillResponse() {
    }

    public AddBillResponse(Long billId,
                           String consumerNumber,
                           Long customerId,
                           String customerDisplayId,
                           String customerName,
                           String customerType,
                           String address,
                           String billingPeriod,
                           String paymentStatus,
                           LocalDate billDate,
                           LocalDate dueDate,
                           LocalDate disconnectionDate,
                           BigDecimal previousReading,
                           BigDecimal currentReading,
                           BigDecimal unitsConsumed,
                           BigDecimal ratePerUnit,
                           BigDecimal energyCharges,
                           BigDecimal serviceCharges,
                           BigDecimal fixedCharges,
                           BigDecimal otherCharges,
                           BigDecimal lateFee,
                           BigDecimal billAmount,
                           BigDecimal dueAmount,
                           String message) {
        this.billId = billId;
        this.consumerNumber = consumerNumber;
        this.customerId = customerId;
        this.customerDisplayId = customerDisplayId;
        this.customerName = customerName;
        this.customerType = customerType;
        this.address = address;
        this.billingPeriod = billingPeriod;
        this.paymentStatus = paymentStatus;
        this.billDate = billDate;
        this.dueDate = dueDate;
        this.disconnectionDate = disconnectionDate;
        this.previousReading = previousReading;
        this.currentReading = currentReading;
        this.unitsConsumed = unitsConsumed;
        this.ratePerUnit = ratePerUnit;
        this.energyCharges = energyCharges;
        this.serviceCharges = serviceCharges;
        this.fixedCharges = fixedCharges;
        this.otherCharges = otherCharges;
        this.lateFee = lateFee;
        this.billAmount = billAmount;
        this.dueAmount = dueAmount;
        this.message = message;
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

    public String getCustomerDisplayId() {
        return customerDisplayId;
    }

    public String getCustomerName() {
        return customerName;
    }

    public String getCustomerType() {
        return customerType;
    }

    public String getAddress() {
        return address;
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

    public BigDecimal getUnitsConsumed() {
        return unitsConsumed;
    }

    public BigDecimal getRatePerUnit() {
        return ratePerUnit;
    }

    public BigDecimal getEnergyCharges() {
        return energyCharges;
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

    public BigDecimal getBillAmount() {
        return billAmount;
    }

    public BigDecimal getDueAmount() {
        return dueAmount;
    }

    public String getMessage() {
        return message;
    }
}