//package com.voltix.admin.repository;
//
//import java.util.List;
//
//import org.springframework.data.domain.Page;
//import org.springframework.data.domain.Pageable;
//import org.springframework.data.jpa.repository.JpaRepository;
//
//import com.voltix.admin.entity.Consumer;
//import com.voltix.admin.entity.Customer;
//import com.voltix.admin.entity.CustomerType;
//
//public interface ConsumerRepository extends JpaRepository<Consumer, String> {
//
//    boolean existsByConsumerNumber(String consumerNumber);
//
//    List<Consumer> findByCustomer(Customer customer);
//
//    List<Consumer> findByCustomer_CustomerId(Long customerId);
//
//    List<Consumer> findByConsumerNumberContaining(String consumerNumber);
//
//    List<Consumer> findByCustomer_FullNameContainingIgnoreCase(String fullName);
//
//    Page<Consumer> findByCustomer_ElectricalSectionAndCustomerType(
//            String electricalSection,
//            CustomerType customerType,
//            Pageable pageable
//    );
//    
//
//    Page<Consumer> findByCustomer_ElectricalSection(
//            String electricalSection,
//            Pageable pageable
//    );
//
//    Page<Consumer> findByCustomerType(
//            CustomerType customerType,
//            Pageable pageable
//    );
//}



package com.voltix.admin.repository;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import com.voltix.admin.entity.Consumer;
import com.voltix.admin.entity.Customer;
import com.voltix.admin.entity.CustomerType;

public interface ConsumerRepository extends JpaRepository<Consumer, String> {

    boolean existsByConsumerNumber(String consumerNumber);

    List<Consumer> findByCustomer(Customer customer);

    List<Consumer> findByCustomer_CustomerId(Long customerId);

    List<Consumer> findByConsumerNumberContaining(String consumerNumber);

    List<Consumer> findByCustomer_FullNameContainingIgnoreCase(String fullName);

    Page<Consumer> findByCustomer_ElectricalSectionAndCustomerType(
            String electricalSection,
            CustomerType customerType,
            Pageable pageable
    );

    Page<Consumer> findByCustomer_ElectricalSection(
            String electricalSection,
            Pageable pageable
    );

    Page<Consumer> findByCustomerType(
            CustomerType customerType,
            Pageable pageable
    );
}


































