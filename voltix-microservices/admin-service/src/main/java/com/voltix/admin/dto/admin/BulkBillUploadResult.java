

package com.voltix.admin.dto.admin;

public class BulkBillUploadResult {

    private int rowNumber;
    private String consumerNumber;
    private String billingPeriod;
    private String status;
    private String message;

    public BulkBillUploadResult() {
    }

    public BulkBillUploadResult(int rowNumber, String consumerNumber,
                                String billingPeriod, String status, String message) {
        this.rowNumber = rowNumber;
        this.consumerNumber = consumerNumber;
        this.billingPeriod = billingPeriod;
        this.status = status;
        this.message = message;
    }

    public int getRowNumber() {
        return rowNumber;
    }

    public String getConsumerNumber() {
        return consumerNumber;
    }

    public String getBillingPeriod() {
        return billingPeriod;
    }

    public String getStatus() {
        return status;
    }

    public String getMessage() {
        return message;
    }
}