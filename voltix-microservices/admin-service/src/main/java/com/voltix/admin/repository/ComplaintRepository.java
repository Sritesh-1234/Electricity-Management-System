

package com.voltix.admin.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import com.voltix.admin.entity.Complaint;
import com.voltix.admin.entity.ComplaintStatus;
import com.voltix.admin.entity.Customer;

public interface ComplaintRepository extends JpaRepository<Complaint, String>, JpaSpecificationExecutor<Complaint> {

    List<Complaint> findByCustomer(Customer customer);

    List<Complaint> findByCustomerOrderBySubmissionDateDesc(Customer customer);

    List<Complaint> findByCustomerAndStatus(Customer customer, ComplaintStatus status);

    Optional<Complaint> findByComplaintIdAndCustomer(String complaintId, Customer customer);

    boolean existsByComplaintId(String complaintId);
}