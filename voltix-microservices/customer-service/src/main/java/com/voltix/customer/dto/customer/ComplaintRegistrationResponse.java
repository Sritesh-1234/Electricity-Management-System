

package com.voltix.customer.dto.customer;

import java.time.LocalDateTime;

public class ComplaintRegistrationResponse {

    private String complaintId;
    private String consumerNumber;
    private String complaintType;
    private String category;
    private String description;
    private String preferredContactMethod;
    private String contactEmail;
    private String contactMobile;
    private String status;
    private LocalDateTime submissionDate;
    private String estimatedResolutionTime;
    private String message;

    public ComplaintRegistrationResponse(String string, String string2, String string3) {
    }

    public ComplaintRegistrationResponse(String complaintId, String consumerNumber,
                                         String complaintType, String category,
                                         String description, String preferredContactMethod,
                                         String contactEmail, String contactMobile,
                                         String status, LocalDateTime submissionDate,
                                         String estimatedResolutionTime, String message) {
        this.complaintId = complaintId;
        this.consumerNumber = consumerNumber;
        this.complaintType = complaintType;
        this.category = category;
        this.description = description;
        this.preferredContactMethod = preferredContactMethod;
        this.contactEmail = contactEmail;
        this.contactMobile = contactMobile;
        this.status = status;
        this.submissionDate = submissionDate;
        this.estimatedResolutionTime = estimatedResolutionTime;
        this.message = message;
    }

    public String getComplaintId() {
        return complaintId;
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

    public String getEstimatedResolutionTime() {
        return estimatedResolutionTime;
    }

    public String getMessage() {
        return message;
    }
}
