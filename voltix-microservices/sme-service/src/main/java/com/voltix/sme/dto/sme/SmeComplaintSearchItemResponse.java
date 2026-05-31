

package com.voltix.sme.dto.sme;

import java.time.LocalDateTime;

public class SmeComplaintSearchItemResponse {

    private String complaintId;
    private Long customerId;
    private String customerName;
    private String consumerNumber;
    private String complaintType;
    private String category;
    private String description;
    private LocalDateTime dateSubmitted;
    private String status;
    private String priority;
    private LocalDateTime lastUpdatedDate;
    private String notes;

    public SmeComplaintSearchItemResponse() {
    }

    public SmeComplaintSearchItemResponse(String complaintId,
                                          Long customerId,
                                          String customerName,
                                          String consumerNumber,
                                          String complaintType,
                                          String category,
                                          String description,
                                          LocalDateTime dateSubmitted,
                                          String status,
                                          String priority,
                                          LocalDateTime lastUpdatedDate,
                                          String notes) {
        this.complaintId = complaintId;
        this.customerId = customerId;
        this.customerName = customerName;
        this.consumerNumber = consumerNumber;
        this.complaintType = complaintType;
        this.category = category;
        this.description = description;
        this.dateSubmitted = dateSubmitted;
        this.status = status;
        this.priority = priority;
        this.lastUpdatedDate = lastUpdatedDate;
        this.notes = notes;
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

    public LocalDateTime getDateSubmitted() {
        return dateSubmitted;
    }

    public String getStatus() {
        return status;
    }

    public String getPriority() {
        return priority;
    }

    public LocalDateTime getLastUpdatedDate() {
        return lastUpdatedDate;
    }

    public String getNotes() {
        return notes;
    }
}