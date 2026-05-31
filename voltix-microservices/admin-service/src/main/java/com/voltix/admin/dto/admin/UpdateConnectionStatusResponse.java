

package com.voltix.admin.dto.admin;

public class UpdateConnectionStatusResponse {

    private String consumerNumber;
    private Long customerId;
    private String customerName;
    private String connectionStatus;
    private String message;

    public UpdateConnectionStatusResponse() {
    }

    public UpdateConnectionStatusResponse(String consumerNumber, Long customerId,
                                          String customerName, String connectionStatus,
                                          String message) {
        this.consumerNumber = consumerNumber;
        this.customerId = customerId;
        this.customerName = customerName;
        this.connectionStatus = connectionStatus;
        this.message = message;
    }

    public String getConsumerNumber() {
        return consumerNumber;
    }

    public Long getCustomerId() {
        return customerId;
    }

    public String getCustomerName() {
        return customerName;
    }

    public String getConnectionStatus() {
        return connectionStatus;
    }

    public String getMessage() {
        return message;
    }
}