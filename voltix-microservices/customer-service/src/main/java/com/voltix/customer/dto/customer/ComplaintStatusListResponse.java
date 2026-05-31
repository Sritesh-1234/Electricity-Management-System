

package com.voltix.customer.dto.customer;

import java.util.List;

public class ComplaintStatusListResponse {

    private List<ComplaintStatusResponse> complaints;
    private String message;

    public ComplaintStatusListResponse() {
    }

    public ComplaintStatusListResponse(List<ComplaintStatusResponse> complaints, String message) {
        this.complaints = complaints;
        this.message = message;
    }

    public List<ComplaintStatusResponse> getComplaints() {
        return complaints;
    }

    public String getMessage() {
        return message;
    }
}