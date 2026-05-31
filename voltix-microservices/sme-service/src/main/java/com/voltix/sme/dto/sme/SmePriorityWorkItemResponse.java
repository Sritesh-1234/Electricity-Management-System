

package com.voltix.sme.dto.sme;

import java.time.LocalDateTime;

public class SmePriorityWorkItemResponse {

    private String complaintId;
    private Long customerId;
    private String customerName;
    private String consumerNumber;
    private String complaintType;
    private String category;
    private String priority;
    private String status;
    private LocalDateTime submissionDate;
    private LocalDateTime lastUpdatedDate;

    public SmePriorityWorkItemResponse() {
    }

    public SmePriorityWorkItemResponse(String complaintId,
                                       Long customerId,
                                       String customerName,
                                       String consumerNumber,
                                       String complaintType,
                                       String category,
                                       String priority,
                                       String status,
                                       LocalDateTime submissionDate,
                                       LocalDateTime lastUpdatedDate) {
        this.complaintId = complaintId;
        this.customerId = customerId;
        this.customerName = customerName;
        this.consumerNumber = consumerNumber;
        this.complaintType = complaintType;
        this.category = category;
        this.priority = priority;
        this.status = status;
        this.submissionDate = submissionDate;
        this.lastUpdatedDate = lastUpdatedDate;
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

    public String getPriority() {
        return priority;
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
}