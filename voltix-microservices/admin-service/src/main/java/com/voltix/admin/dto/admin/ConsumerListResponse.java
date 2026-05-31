

package com.voltix.admin.dto.admin;

import java.util.List;

public class ConsumerListResponse {

    private List<ConsumerListItemResponse> consumers;
    private int page;
    private int size;
    private long totalElements;
    private int totalPages;
    private boolean last;

    public ConsumerListResponse() {
    }

    public ConsumerListResponse(List<ConsumerListItemResponse> consumers, int page, int size,
                                long totalElements, int totalPages, boolean last) {
        this.consumers = consumers;
        this.page = page;
        this.size = size;
        this.totalElements = totalElements;
        this.totalPages = totalPages;
        this.last = last;
    }

    public List<ConsumerListItemResponse> getConsumers() {
        return consumers;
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
}