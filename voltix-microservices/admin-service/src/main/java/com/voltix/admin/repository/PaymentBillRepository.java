package com.voltix.admin.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.voltix.admin.entity.Bill;
import com.voltix.admin.entity.Payment;
import com.voltix.admin.entity.PaymentBill;

public interface PaymentBillRepository extends JpaRepository<PaymentBill, Long> {

    List<PaymentBill> findByPayment(Payment payment);

    List<PaymentBill> findByBill(Bill bill);
}