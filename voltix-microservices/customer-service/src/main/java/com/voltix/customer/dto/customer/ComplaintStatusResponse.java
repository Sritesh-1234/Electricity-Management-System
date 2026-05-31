

package com.voltix.customer.dto.customer;

import java.time.LocalDateTime;

public class ComplaintStatusResponse {

    private String complaintId;
    private String consumerNumber;
    private LocalDateTime submissionDate;
    private String complaintType;
    private String category;
    private String status;
    private String estimatedResolutionTime;
    private String message;

    public ComplaintStatusResponse() {
    }

    public ComplaintStatusResponse(String complaintId, String consumerNumber,
                                   LocalDateTime submissionDate, String complaintType,
                                   String category, String status,
                                   String estimatedResolutionTime, String message) {
        this.complaintId = complaintId;
        this.consumerNumber = consumerNumber;
        this.submissionDate = submissionDate;
        this.complaintType = complaintType;
        this.category = category;
        this.status = status;
        this.estimatedResolutionTime = estimatedResolutionTime;
        this.message = message;
    }

    public String getComplaintId() {
        return complaintId;
    }

    public String getConsumerNumber() {
        return consumerNumber;
    }

    public LocalDateTime getSubmissionDate() {
        return submissionDate;
    }

    public String getComplaintType() {
        return complaintType;
    }

    public String getCategory() {
        return category;
    }

    public String getStatus() {
        return status;
    }

    public String getEstimatedResolutionTime() {
        return estimatedResolutionTime;
    }

    public String getMessage() {
        return message;
    }
}