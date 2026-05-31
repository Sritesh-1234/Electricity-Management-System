

package com.voltix.admin.dto.admin;

import java.time.LocalDateTime;

public class AdminComplaintSearchItemResponse {

    private String complaintId;
    private Long customerId;
    private String customerName;
    private String consumerNumber;
    private String complaintType;
    private String category;
    private LocalDateTime dateSubmitted;
    private String status;
    private LocalDateTime lastUpdatedDate;
    private String notes;
    private String description;
    private String priority;
    private String preferredContactMethod;
    private String contactEmail;
    private String contactMobile;
    private String estimatedResolutionTime;

    public AdminComplaintSearchItemResponse() {
    }

    public AdminComplaintSearchItemResponse(String complaintId, Long customerId,
                                            String customerName, String consumerNumber,
                                            String complaintType, String category,
                                            LocalDateTime dateSubmitted, String status,
                                            LocalDateTime lastUpdatedDate, String notes,
                                            String description, String priority,
                                            String preferredContactMethod, String contactEmail,
                                            String contactMobile, String estimatedResolutionTime) {
        this.complaintId = complaintId;
        this.customerId = customerId;
        this.customerName = customerName;
        this.consumerNumber = consumerNumber;
        this.complaintType = complaintType;
        this.category = category;
        this.dateSubmitted = dateSubmitted;
        this.status = status;
        this.lastUpdatedDate = lastUpdatedDate;
        this.notes = notes;
        this.description = description;
        this.priority = priority;
        this.preferredContactMethod = preferredContactMethod;
        this.contactEmail = contactEmail;
        this.contactMobile = contactMobile;
        this.estimatedResolutionTime = estimatedResolutionTime;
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

    public LocalDateTime getDateSubmitted() {
        return dateSubmitted;
    }

    public String getStatus() {
        return status;
    }

    public LocalDateTime getLastUpdatedDate() {
        return lastUpdatedDate;
    }

    public String getNotes() {
        return notes;
    }

    public String getDescription() {
        return description;
    }

    public String getPriority() {
        return priority;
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

    public String getEstimatedResolutionTime() {
        return estimatedResolutionTime;
    }
}