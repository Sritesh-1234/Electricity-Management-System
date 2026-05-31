
package com.voltix.admin.dto.admin;

import java.util.List;

public class BillHistoryResponse {

    private List<BillHistoryItemResponse> bills;
    private int page;
    private int size;
    private long totalElements;
    private int totalPages;
    private boolean last;
    private String message;

    public BillHistoryResponse() {
    }

    public BillHistoryResponse(List<BillHistoryItemResponse> bills, int page, int size,
                               long totalElements, int totalPages, boolean last, String message) {
        this.bills = bills;
        this.page = page;
        this.size = size;
        this.totalElements = totalElements;
        this.totalPages = totalPages;
        this.last = last;
        this.message = message;
    }

    public List<BillHistoryItemResponse> getBills() {
        return bills;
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
