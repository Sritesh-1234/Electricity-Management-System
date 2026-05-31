

package com.voltix.admin.dto.admin;

import java.util.List;

public class BulkBillUploadResponse {

    private int totalRows;
    private int successCount;
    private int failedCount;
    private List<BulkBillUploadResult> results;
    private String message;

    public BulkBillUploadResponse() {
    }

    public BulkBillUploadResponse(int totalRows, int successCount, int failedCount,
                                  List<BulkBillUploadResult> results, String message) {
        this.totalRows = totalRows;
        this.successCount = successCount;
        this.failedCount = failedCount;
        this.results = results;
        this.message = message;
    }

    public int getTotalRows() {
        return totalRows;
    }

    public int getSuccessCount() {
        return successCount;
    }

    public int getFailedCount() {
        return failedCount;
    }

    public List<BulkBillUploadResult> getResults() {
        return results;
    }

    public String getMessage() {
        return message;
    }
}
