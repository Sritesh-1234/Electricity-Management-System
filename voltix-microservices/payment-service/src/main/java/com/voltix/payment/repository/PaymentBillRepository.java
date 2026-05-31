package com.voltix.payment.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.voltix.payment.entity.Payment;
import com.voltix.payment.entity.PaymentBill;

public interface PaymentBillRepository extends JpaRepository<PaymentBill, Long> {

    List<PaymentBill> findByPayment(Payment payment);

    List<PaymentBill> findByBillId(Long billId);
}