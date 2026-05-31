

package com.voltix.admin.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.voltix.admin.dto.admin.AdminComplaintSearchItemResponse;
import com.voltix.admin.dto.admin.AdminComplaintSearchResponse;
import com.voltix.admin.dto.admin.UpdateComplaintStatusRequest;
import com.voltix.admin.dto.admin.UpdateComplaintStatusResponse;
import com.voltix.admin.entity.Complaint;
import com.voltix.admin.entity.ComplaintPriority;
import com.voltix.admin.entity.ComplaintStatus;
import com.voltix.admin.entity.Customer;
import com.voltix.admin.exception.BadRequestException;
import com.voltix.admin.exception.ResourceNotFoundException;
import com.voltix.admin.repository.ComplaintRepository;

import jakarta.persistence.criteria.Predicate;

@Service
public class AdminComplaintService {

    private final ComplaintRepository complaintRepository;

    public AdminComplaintService(ComplaintRepository complaintRepository) {
        this.complaintRepository = complaintRepository;
    }

    public AdminComplaintSearchResponse searchComplaints(Long customerId,
                                                         String consumerNumber,
                                                         String complaintId,
                                                         String complaintType,
                                                         String status,
                                                         String startDate,
                                                         String endDate,
                                                         int page,
                                                         int size) {

        if (page < 0) {
            throw new BadRequestException("Page number cannot be negative.");
        }

        if (size <= 0) {
            throw new BadRequestException("Page size must be greater than zero.");
        }

        Pageable pageable = PageRequest.of(
                page,
                size,
                Sort.by("lastUpdatedDate").descending()
        );

        Specification<Complaint> specification = buildComplaintSearchSpecification(
                customerId,
                consumerNumber,
                complaintId,
                complaintType,
                status,
                startDate,
                endDate
        );

        Page<Complaint> complaintPage = complaintRepository.findAll(specification, pageable);

        List<AdminComplaintSearchItemResponse> complaints = complaintPage
                .getContent()
                .stream()
                .map(this::mapToAdminComplaintSearchItem)
                .collect(Collectors.toList());

        String message = complaints.isEmpty()
                ? "No complaints found for the selected criteria."
                : "Complaint list fetched successfully.";

        return new AdminComplaintSearchResponse(
                complaints,
                complaintPage.getNumber(),
                complaintPage.getSize(),
                complaintPage.getTotalElements(),
                complaintPage.getTotalPages(),
                complaintPage.isLast(),
                message
        );
    }

    @Transactional
    public UpdateComplaintStatusResponse updateComplaintStatus(
            String complaintId,
            UpdateComplaintStatusRequest request) {

        if (complaintId == null || complaintId.trim().isEmpty()) {
            throw new BadRequestException("Complaint ID is required.");
        }

        if (request.getStatus() == null || request.getStatus().trim().isEmpty()) {
            throw new BadRequestException("Complaint status is required.");
        }

        if (request.getNotes() != null && request.getNotes().trim().length() > 1000) {
            throw new BadRequestException("Notes cannot exceed 1000 characters.");
        }

        Complaint complaint = complaintRepository.findById(complaintId.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found."));

        ComplaintStatus newStatus = parseComplaintStatus(request.getStatus());

        complaint.setStatus(newStatus);
        complaint.setNotes(request.getNotes() == null ? null : request.getNotes().trim());
        complaint.setLastUpdatedDate(LocalDateTime.now());

        if (request.getPriority() != null && !request.getPriority().trim().isEmpty()) {
            complaint.setPriority(parseComplaintPriority(request.getPriority()));
        }

        Complaint updatedComplaint = complaintRepository.save(complaint);

        Customer customer = updatedComplaint.getCustomer();

        return new UpdateComplaintStatusResponse(
                updatedComplaint.getComplaintId(),
                customer.getCustomerId(),
                updatedComplaint.getConsumer().getConsumerNumber(),
                updatedComplaint.getComplaintType(),
                updatedComplaint.getCategory(),
                updatedComplaint.getStatus().name(),
                updatedComplaint.getNotes(),
                updatedComplaint.getLastUpdatedDate(),
                "Complaint status updated successfully."
        );
    }

    private Specification<Complaint> buildComplaintSearchSpecification(Long customerId,
                                                                       String consumerNumber,
                                                                       String complaintId,
                                                                       String complaintType,
                                                                       String status,
                                                                       String startDate,
                                                                       String endDate) {

        return (root, query, criteriaBuilder) -> {

            List<Predicate> predicates = new ArrayList<>();

            if (customerId != null) {
                predicates.add(criteriaBuilder.equal(
                        root.get("customer").get("customerId"),
                        customerId
                ));
            }

            if (consumerNumber != null && !consumerNumber.trim().isEmpty()) {
                predicates.add(criteriaBuilder.equal(
                        root.get("consumer").get("consumerNumber"),
                        consumerNumber.trim()
                ));
            }

            if (complaintId != null && !complaintId.trim().isEmpty()) {
                predicates.add(criteriaBuilder.equal(
                        root.get("complaintId"),
                        complaintId.trim()
                ));
            }

            if (complaintType != null && !complaintType.trim().isEmpty()) {
                predicates.add(criteriaBuilder.equal(
                        criteriaBuilder.upper(root.get("complaintType")),
                        normalizeComplaintType(complaintType)
                ));
            }

            if (status != null && !status.trim().isEmpty()) {
                ComplaintStatus parsedStatus = parseComplaintStatus(status);

                predicates.add(criteriaBuilder.equal(
                        root.get("status"),
                        parsedStatus
                ));
            }

            if (startDate != null && !startDate.trim().isEmpty()) {
                LocalDateTime parsedStartDate = parseDate(startDate).atStartOfDay();

                predicates.add(criteriaBuilder.greaterThanOrEqualTo(
                        root.get("submissionDate"),
                        parsedStartDate
                ));
            }

            if (endDate != null && !endDate.trim().isEmpty()) {
                LocalDateTime parsedEndDate = parseDate(endDate).atTime(23, 59, 59);

                predicates.add(criteriaBuilder.lessThanOrEqualTo(
                        root.get("submissionDate"),
                        parsedEndDate
                ));
            }

            return criteriaBuilder.and(predicates.toArray(new Predicate[0]));
        };
    }

    private AdminComplaintSearchItemResponse mapToAdminComplaintSearchItem(Complaint complaint) {

        Customer customer = complaint.getCustomer();

        return new AdminComplaintSearchItemResponse(
                complaint.getComplaintId(),
                customer.getCustomerId(),
                customer.getFullName(),
                complaint.getConsumer().getConsumerNumber(),
                complaint.getComplaintType(),
                complaint.getCategory(),
                complaint.getSubmissionDate(),
                complaint.getStatus().name(),
                complaint.getLastUpdatedDate(),
                complaint.getNotes(),
                complaint.getDescription(),
                complaint.getPriority() == null ? null : complaint.getPriority().name(),
                complaint.getPreferredContactMethod() == null
                        ? null
                        : complaint.getPreferredContactMethod().name(),
                complaint.getContactEmail(),
                complaint.getContactMobile(),
                complaint.getEstimatedResolutionTime()
        );
    }

    private ComplaintPriority parseComplaintPriority(String priority) {
        try {
            String normalized = priority.trim().toUpperCase();
            if ("CRITICAL".equals(normalized)) {
                return ComplaintPriority.HIGH;
            }
            return ComplaintPriority.valueOf(normalized);
        } catch (Exception e) {
            throw new BadRequestException("Invalid priority. Allowed values are LOW, MEDIUM, HIGH.");
        }
    }

    private ComplaintStatus parseComplaintStatus(String status) {
        try {
            return ComplaintStatus.valueOf(status.trim().toUpperCase());
        } catch (Exception e) {
            throw new BadRequestException("Invalid complaint status. Allowed values are PENDING, IN_PROGRESS, RESOLVED, CLOSED.");
        }
    }

    private LocalDate parseDate(String date) {
        try {
            return LocalDate.parse(date.trim());
        } catch (Exception e) {
            throw new BadRequestException("Invalid date format. Use yyyy-MM-dd.");
        }
    }

    private String normalizeComplaintType(String complaintType) {

        String value = complaintType.trim().toUpperCase().replace(" ", "_");

        switch (value) {
            case "BILLING":
            case "BILLING_ISSUE":
                return "BILLING_ISSUE";

            case "POWER":
            case "POWER_OUTAGE":
            case "SERVICE_INTERRUPTION":
                return "POWER_OUTAGE";

            case "METER":
            case "METER_READING":
            case "METER_READING_ISSUE":
                return "METER_READING_ISSUE";

            default:
                throw new BadRequestException("Invalid complaint type. Allowed values are BILLING_ISSUE, POWER_OUTAGE, METER_READING_ISSUE.");
        }
    }
}
