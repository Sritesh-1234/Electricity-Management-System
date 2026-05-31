

package com.voltix.sme.dto.sme;

import java.util.List;

public class SmeComplaintSearchResponse {

    private long totalAssigned;
    private long inProgress;
    private long resolved;
    private long pending;
    private long highPriority;

    private List<SmeComplaintSearchItemResponse> complaints;
    private int page;
    private int size;
    private long totalElements;
    private int totalPages;
    private boolean last;
    private String message;

    public SmeComplaintSearchResponse() {
    }

    public SmeComplaintSearchResponse(long totalAssigned,
                                      long inProgress,
                                      long resolved,
                                      long pending,
                                      long highPriority,
                                      List<SmeComplaintSearchItemResponse> complaints,
                                      int page,
                                      int size,
                                      long totalElements,
                                      int totalPages,
                                      boolean last,
                                      String message) {
        this.totalAssigned = totalAssigned;
        this.inProgress = inProgress;
        this.resolved = resolved;
        this.pending = pending;
        this.highPriority = highPriority;
        this.complaints = complaints;
        this.page = page;
        this.size = size;
        this.totalElements = totalElements;
        this.totalPages = totalPages;
        this.last = last;
        this.message = message;
    }

    public long getTotalAssigned() {
        return totalAssigned;
    }

    public long getInProgress() {
        return inProgress;
    }

    public long getResolved() {
        return resolved;
    }

    public long getPending() {
        return pending;
    }

    public long getHighPriority() {
        return highPriority;
    }

    public List<SmeComplaintSearchItemResponse> getComplaints() {
        return complaints;
    }

    public int getPage() {
        return page;
    }

    public int getSize() {
        return size;
    }

    public long getTotalElements() {
        return totalElements;
    }

    public int getTotalPages() {
        return totalPages;
    }

    public boolean isLast() {
        return last;
    }

    public String getMessage() {
        return message;
    }
}