


package com.voltix.customer.dto.customer;

import java.time.LocalDateTime;

public class ComplaintDetailResponse {

    private String complaintId;
    private Long customerId;
    private String customerName;
    private String consumerNumber;
    private String complaintType;
    private String category;
    private String description;
    private String preferredContactMethod;
    private String contactEmail;
    private String contactMobile;
    private String status;
    private LocalDateTime submissionDate;
    private LocalDateTime lastUpdatedDate;
    private String notes;
    private String estimatedResolutionTime;
    private String message;

    public ComplaintDetailResponse() {
    }

    public ComplaintDetailResponse(String complaintId, Long customerId, String customerName,
                                   String consumerNumber, String complaintType, String category,
                                   String description, String preferredContactMethod,
                                   String contactEmail, String contactMobile, String status,
                                   LocalDateTime submissionDate, LocalDateTime lastUpdatedDate,
                                   String notes, String estimatedResolutionTime, String message) {
        this.complaintId = complaintId;
        this.customerId = customerId;
        this.customerName = customerName;
        this.consumerNumber = consumerNumber;
        this.complaintType = complaintType;
        this.category = category;
        this.description = description;
        this.preferredContactMethod = preferredContactMethod;
        this.contactEmail = contactEmail;
        this.contactMobile = contactMobile;
        this.status = status;
        this.submissionDate = submissionDate;
        this.lastUpdatedDate = lastUpdatedDate;
        this.notes = notes;
        this.estimatedResolutionTime = estimatedResolutionTime;
        this.message = message;
    }

    public String getComplaintId() {
        return complaintId;
    }

    public Long getCustomerId() {
        return customerId;
    }

    public String getCustomerName() {
        return customerName;
    }

    public String getConsumerNumber() {
        return consumerNumber;
    }

    public String getComplaintType() {
        return complaintType;
    }

    public String getCategory() {
        return category;
    }

    public String getDescription() {
        return description;
    }

    public String getPreferredContactMethod() {
        return preferredContactMethod;
    }

    public String getContactEmail() {
        return contactEmail;
    }

    public String getContactMobile() {
        return contactMobile;
    }

    public String getStatus() {
        return status;
    }

    public LocalDateTime getSubmissionDate() {
        return submissionDate;
    }

    public LocalDateTime getLastUpdatedDate() {
        return lastUpdatedDate;
    }

    public String getNotes() {
        return notes;
    }

    public String getEstimatedResolutionTime() {
        return estimatedResolutionTime;
    }

    public String getMessage() {
        return message;
    }
}