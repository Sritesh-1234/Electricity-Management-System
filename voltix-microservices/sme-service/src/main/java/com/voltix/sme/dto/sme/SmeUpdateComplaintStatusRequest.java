

package com.voltix.sme.dto.sme;

public class SmeUpdateComplaintStatusRequest {

    private String status;
    private String notes;

    public SmeUpdateComplaintStatusRequest() {
    }

    public String getStatus() {
        return status;
    }

    public String getNotes() {
        return notes;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }
}
