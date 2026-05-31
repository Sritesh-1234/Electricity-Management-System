

package com.voltix.admin.dto.admin;

public class ValidateConsumerResponse {

    private boolean valid;
    private String consumerNumber;
    private Long customerId;
    private String customerDisplayId;
    private String customerName;
    private String customerType;
    private String address;
    private String connectionStatus;
    private String message;

    public ValidateConsumerResponse() {
    }

    public ValidateConsumerResponse(boolean valid,
                                    String consumerNumber,
                                    Long customerId,
                                    String customerDisplayId,
                                    String customerName,
                                    String customerType,
                                    String address,
                                    String connectionStatus,
                                    String message) {
        this.valid = valid;
        this.consumerNumber = consumerNumber;
        this.customerId = customerId;
        this.customerDisplayId = customerDisplayId;
        this.customerName = customerName;
        this.customerType = customerType;
        this.address = address;
        this.connectionStatus = connectionStatus;
        this.message = message;
    }

    public boolean isValid() {
        return valid;
    }

    public String getConsumerNumber() {
        return consumerNumber;
    }

    public Long getCustomerId() {
        return customerId;
    }

    public String getCustomerDisplayId() {
        return customerDisplayId;
    }

    public String getCustomerName() {
        return customerName;
    }

    public String getCustomerType() {
        return customerType;
    }

    public String getAddress() {
        return address;
    }

    public String getConnectionStatus() {
        return connectionStatus;
    }

    public String getMessage() {
        return message;
    }
}