package com.voltix.admin.dto.admin;

public class AddCustomerResponse {

    private Long customerId;
    private String customerName;
    private String email;
    private String consumerNumber;
    private String defaultPassword;
    private String message;

    public AddCustomerResponse() {
    }

    public AddCustomerResponse(Long customerId, String customerName, String email,
                               String consumerNumber, String defaultPassword, String message) {
        this.customerId = customerId;
        this.customerName = customerName;
        this.email = email;
        this.consumerNumber = consumerNumber;
        this.defaultPassword = defaultPassword;
        this.message = message;
    }

    public Long getCustomerId() {
        return customerId;
    }

    public String getCustomerName() {
        return customerName;
    }

    public String getEmail() {
        return email;
    }

    public String getConsumerNumber() {
        return consumerNumber;
    }

    public String getDefaultPassword() {
        return defaultPassword;
    }

    public String getMessage() {
        return message;
    }
}