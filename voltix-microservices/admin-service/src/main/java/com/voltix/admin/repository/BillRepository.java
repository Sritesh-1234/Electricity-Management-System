package com.voltix.admin.repository;

import java.time.LocalDate;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import com.voltix.admin.entity.Bill;
import com.voltix.admin.entity.Consumer;
import com.voltix.admin.entity.PaymentStatus;

import java.util.Optional;

public interface BillRepository extends JpaRepository<Bill, Long> {

    boolean existsByConsumerAndBillingPeriod(Consumer consumer, String billingPeriod);
    
    Optional<Bill> findTopByConsumerOrderByBillDateDesc(Consumer consumer);

    List<Bill> findByConsumer(Consumer consumer);

    List<Bill> findByConsumerIn(List<Consumer> consumers);

    List<Bill> findByConsumerInAndBillDateBetween(
            List<Consumer> consumers,
            LocalDate startDate,
            LocalDate endDate
    );

    List<Bill> findByConsumerInAndPaymentStatusAndBillDateBetween(
            List<Consumer> consumers,
            PaymentStatus paymentStatus,
            LocalDate startDate,
            LocalDate endDate
    );

    List<Bill> findByConsumerAndPaymentStatus(Consumer consumer, PaymentStatus paymentStatus);

    List<Bill> findByConsumerInAndPaymentStatus(List<Consumer> consumers, PaymentStatus paymentStatus);

    Page<Bill> findByConsumer(Consumer consumer, Pageable pageable);

    Page<Bill> findByConsumerAndBillingPeriodIgnoreCase(
            Consumer consumer,
            String billingPeriod,
            Pageable pageable
    );

    Page<Bill> findByConsumerAndPaymentStatus(
            Consumer consumer,
            PaymentStatus paymentStatus,
            Pageable pageable
    );

    Page<Bill> findByConsumerAndBillingPeriodIgnoreCaseAndPaymentStatus(
            Consumer consumer,
            String billingPeriod,
            PaymentStatus paymentStatus,
            Pageable pageable
    );

    Page<Bill> findByConsumerIn(
            List<Consumer> consumers,
            Pageable pageable
    );

    Page<Bill> findByConsumerInAndBillingPeriodIgnoreCase(
            List<Consumer> consumers,
            String billingPeriod,
            Pageable pageable
    );

    Page<Bill> findByConsumerInAndPaymentStatus(
            List<Consumer> consumers,
            PaymentStatus paymentStatus,
            Pageable pageable
    );

    Page<Bill> findByConsumerInAndBillingPeriodIgnoreCaseAndPaymentStatus(
            List<Consumer> consumers,
            String billingPeriod,
            PaymentStatus paymentStatus,
            Pageable pageable
    );
}