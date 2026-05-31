

package com.voltix.admin.service;

import org.springframework.stereotype.Service;

import com.voltix.admin.dto.admin.AdminDashboardResponse;
import com.voltix.admin.entity.Complaint;
import com.voltix.admin.repository.BillRepository;
import com.voltix.admin.repository.ComplaintRepository;
import com.voltix.admin.repository.ConsumerRepository;
import com.voltix.admin.repository.CustomerRepository;

@Service
public class AdminDashboardService {

    private final CustomerRepository customerRepository;
    private final ConsumerRepository consumerRepository;
    private final BillRepository billRepository;
    private final ComplaintRepository complaintRepository;

    public AdminDashboardService(CustomerRepository customerRepository,
                                 ConsumerRepository consumerRepository,
                                 BillRepository billRepository,
                                 ComplaintRepository complaintRepository) {
        this.customerRepository = customerRepository;
        this.consumerRepository = consumerRepository;
        this.billRepository = billRepository;
        this.complaintRepository = complaintRepository;
    }

    public AdminDashboardResponse getAdminDashboard() {

        long totalCustomers = customerRepository.count();
        long totalConsumers = consumerRepository.count();
        long totalBills = billRepository.count();

        long openComplaints = complaintRepository.findAll()
                .stream()
                .filter(this::isOpenComplaint)
                .count();

        return new AdminDashboardResponse(
                totalCustomers,
                totalConsumers,
                totalBills,
                openComplaints,
                "Admin dashboard fetched successfully."
        );
    }

    private boolean isOpenComplaint(Complaint complaint) {

        if (complaint == null || complaint.getStatus() == null) {
            return false;
        }

        String status = complaint.getStatus().toString();

        return !status.equalsIgnoreCase("RESOLVED")
                && !status.equalsIgnoreCase("CLOSED")
                && !status.equalsIgnoreCase("REJECTED");
    }
}
