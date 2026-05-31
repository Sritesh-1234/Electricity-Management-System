package com.voltix.payment.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "payment_bills")
public class PaymentBill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long paymentBillId;

    @ManyToOne
    @JoinColumn(name = "payment_id", nullable = false)
    private Payment payment;

    @Column(nullable = false)
    private Long billId;

    public PaymentBill() {
    }

    public PaymentBill(Payment payment, Long billId) {
        this.payment = payment;
        this.billId = billId;
    }

    public Long getPaymentBillId() { return paymentBillId; }
    public void setPaymentBillId(Long paymentBillId) { this.paymentBillId = paymentBillId; }
    public Payment getPayment() { return payment; }
    public void setPayment(Payment payment) { this.payment = payment; }
    public Long getBillId() { return billId; }
    public void setBillId(Long billId) { this.billId = billId; }
}