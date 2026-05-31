

package com.voltix.customer.dto.customer;

import java.time.LocalDateTime;

public class ComplaintHistoryItemResponse {

    private String complaintId;
    private String consumerNumber;
    private String complaintType;
    private String category;
    private LocalDateTime submissionDate;
    private LocalDateTime lastUpdatedDate;
    private String status;
    private String notes;
    private String estimatedResolutionTime;

    public ComplaintHistoryItemResponse() {
    }

    public ComplaintHistoryItemResponse(String complaintId, String consumerNumber,
                                        String complaintType, String category,
                                        LocalDateTime submissionDate,
                                        LocalDateTime lastUpdatedDate,
                                        String status, String notes,
                                        String estimatedResolutionTime) {
        this.complaintId = complaintId;
        this.consumerNumber = consumerNumber;
        this.complaintType = complaintType;
        this.category = category;
        this.submissionDate = submissionDate;
        this.lastUpdatedDate = lastUpdatedDate;
        this.status = status;
        this.notes = notes;
        this.estimatedResolutionTime = estimatedResolutionTime;
    }

    public ComplaintHistoryItemResponse(String string, String string2, String string3, String string4, String string5,
			String string6, String string7, String string8, String string9) {
		// TODO Auto-generated constructor stub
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

    public LocalDateTime getSubmissionDate() {
        return submissionDate;
    }

    public LocalDateTime getLastUpdatedDate() {
        return lastUpdatedDate;
    }

    public String getStatus() {
        return status;
    }

    public String getNotes() {
        return notes;
    }

    public String getEstimatedResolutionTime() {
        return estimatedResolutionTime;
    }
}
