


package com.voltix.admin.dto.admin;

public class UpdateComplaintStatusRequest {

    private String status;
    private String notes;
    private String priority;

    public UpdateComplaintStatusRequest() {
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

    public String getPriority() {
        return priority;
    }

    public void setPriority(String priority) {
        this.priority = priority;
    }
}