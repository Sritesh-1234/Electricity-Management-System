
package com.voltix.admin.entity;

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

    @ManyToOne
    @JoinColumn(name = "bill_id", nullable = false)
    private Bill bill;

    public PaymentBill() {
    }

    public PaymentBill(Payment payment, Bill bill) {
        this.payment = payment;
        this.bill = bill;
    }

    public Long getPaymentBillId() {
        return paymentBillId;
    }

    public Payment getPayment() {
        return payment;
    }

    public Bill getBill() {
        return bill;
    }

    public void setPaymentBillId(Long paymentBillId) {
        this.paymentBillId = paymentBillId;
    }

    public void setPayment(Payment payment) {
        this.payment = payment;
    }

    public void setBill(Bill bill) {
        this.bill = bill;
    }
}