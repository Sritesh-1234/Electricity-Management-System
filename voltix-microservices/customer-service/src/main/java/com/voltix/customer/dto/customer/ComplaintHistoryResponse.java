


package com.voltix.customer.dto.customer;

import java.util.List;

public class ComplaintHistoryResponse {

    private List<ComplaintHistoryItemResponse> complaints;
    private String message;

    public ComplaintHistoryResponse() {
    }

    public ComplaintHistoryResponse(List<ComplaintHistoryItemResponse> complaints, String message) {
        this.complaints = complaints;
        this.message = message;
    }

    public List<ComplaintHistoryItemResponse> getComplaints() {
        return complaints;
    }

    public String getMessage() {
        return message;
    }
}