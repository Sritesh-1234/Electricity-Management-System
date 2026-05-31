
package com.voltix.admin.entity;

import java.math.BigDecimal;
import java.time.LocalDate;

import jakarta.persistence.*;

@Entity
@Table(
        name = "bills",
        uniqueConstraints = {
                @UniqueConstraint(columnNames = {"consumer_number", "billing_period"})
        }
)
public class Bill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long billId;

    @ManyToOne
    @JoinColumn(name = "consumer_number", nullable = false)
    private Consumer consumer;

    @Column(name = "billing_period", nullable = false, length = 30)
    private String billingPeriod;

    @Column(nullable = false)
    private LocalDate billDate;

    @Column(nullable = false)
    private LocalDate dueDate;

    @Column(nullable = false)
    private LocalDate disconnectionDate;

    @Column(precision = 12, scale = 2)
    private BigDecimal previousReading;

    @Column(precision = 12, scale = 2)
    private BigDecimal currentReading;

    @Column(precision = 12, scale = 2)
    private BigDecimal unitsConsumed;

    @Column(precision = 12, scale = 2)
    private BigDecimal ratePerUnit;

    @Column(precision = 12, scale = 2)
    private BigDecimal energyCharges;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal billAmount;

    @Column(precision = 12, scale = 2)
    private BigDecimal serviceCharges = BigDecimal.ZERO;

    @Column(precision = 12, scale = 2)
    private BigDecimal fixedCharges = BigDecimal.ZERO;

    @Column(precision = 12, scale = 2)
    private BigDecimal otherCharges = BigDecimal.ZERO;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal lateFee = BigDecimal.ZERO;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal dueAmount;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private PaymentStatus paymentStatus = PaymentStatus.UNPAID;

    private LocalDate paymentDate;

    @Column(length = 30)
    private String modeOfPayment;

    public Bill() {
    }

    public Long getBillId() {
        return billId;
    }

    public Consumer getConsumer() {
        return consumer;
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

    public BigDecimal getBillAmount() {
        return billAmount;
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

    public BigDecimal getDueAmount() {
        return dueAmount;
    }

    public PaymentStatus getPaymentStatus() {
        return paymentStatus;
    }

    public LocalDate getPaymentDate() {
        return paymentDate;
    }

    public String getModeOfPayment() {
        return modeOfPayment;
    }

    public void setBillId(Long billId) {
        this.billId = billId;
    }

    public void setConsumer(Consumer consumer) {
        this.consumer = consumer;
    }

    public void setBillingPeriod(String billingPeriod) {
        this.billingPeriod = billingPeriod;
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

    public void setUnitsConsumed(BigDecimal unitsConsumed) {
        this.unitsConsumed = unitsConsumed;
    }

    public void setRatePerUnit(BigDecimal ratePerUnit) {
        this.ratePerUnit = ratePerUnit;
    }

    public void setEnergyCharges(BigDecimal energyCharges) {
        this.energyCharges = energyCharges;
    }

    public void setBillAmount(BigDecimal billAmount) {
        this.billAmount = billAmount;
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

    public void setDueAmount(BigDecimal dueAmount) {
        this.dueAmount = dueAmount;
    }

    public void setPaymentStatus(PaymentStatus paymentStatus) {
        this.paymentStatus = paymentStatus;
    }

    public void setPaymentDate(LocalDate paymentDate) {
        this.paymentDate = paymentDate;
    }

    public void setModeOfPayment(String modeOfPayment) {
        this.modeOfPayment = modeOfPayment;
    }
}