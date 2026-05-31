

package com.voltix.customer.dto.auth;

public class CustomerSelfRegistrationResponse {

    private Long customerId;
    private String customerName;
    private String email;
    private String consumerNumber;
    private String userId;
    private String message;

    public CustomerSelfRegistrationResponse() {
    }

    public CustomerSelfRegistrationResponse(Long customerId, String customerName,
                                            String email, String consumerNumber,
                                            String userId, String message) {
        this.customerId = customerId;
        this.customerName = customerName;
        this.email = email;
        this.consumerNumber = consumerNumber;
        this.userId = userId;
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

    public String getUserId() {
        return userId;
    }

    public String getMessage() {
        return message;
    }
}
