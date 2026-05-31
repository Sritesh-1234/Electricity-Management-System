

package com.voltix.admin.dto.admin;

import java.util.List;

public class AdminComplaintSearchResponse {

    private List<AdminComplaintSearchItemResponse> complaints;
    private int page;
    private int size;
    private long totalElements;
    private int totalPages;
    private boolean last;
    private String message;

    public AdminComplaintSearchResponse() {
    }

    public AdminComplaintSearchResponse(List<AdminComplaintSearchItemResponse> complaints,
                                        int page, int size, long totalElements,
                                        int totalPages, boolean last, String message) {
        this.complaints = complaints;
        this.page = page;
        this.size = size;
        this.totalElements = totalElements;
        this.totalPages = totalPages;
        this.last = last;
        this.message = message;
    }

    public List<AdminComplaintSearchItemResponse> getComplaints() {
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