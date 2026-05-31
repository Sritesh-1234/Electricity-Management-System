


package com.voltix.sme.dto.sme;

import java.time.LocalDateTime;

public class SmeUpdateComplaintStatusResponse {

    private String complaintId;
    private Long customerId;
    private String consumerNumber;
    private String complaintType;
    private String category;
    private String status;
    private String notes;
    private LocalDateTime lastUpdatedDate;
    private String message;

    public SmeUpdateComplaintStatusResponse() {
    }

    public SmeUpdateComplaintStatusResponse(String complaintId, Long customerId,
                                            String consumerNumber, String complaintType,
                                            String category, String status, String notes,
                                            LocalDateTime lastUpdatedDate, String message) {
        this.complaintId = complaintId;
        this.customerId = customerId;
        this.consumerNumber = consumerNumber;
        this.complaintType = complaintType;
        this.category = category;
        this.status = status;
        this.notes = notes;
        this.lastUpdatedDate = lastUpdatedDate;
        this.message = message;
    }

    public String getComplaintId() {
        return complaintId;
    }

    public Long getCustomerId() {
        return customerId;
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

    public String getStatus() {
        return status;
    }

    public String getNotes() {
        return notes;
    }

    public LocalDateTime getLastUpdatedDate() {
        return lastUpdatedDate;
    }

    public String getMessage() {
        return message;
    }
}