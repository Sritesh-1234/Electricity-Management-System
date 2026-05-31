

package com.voltix.customer.dto.customer;

import java.util.List;

public class CustomerProfileResponse {

    private Long customerId;
    private String fullName;
    private String email;
    private String mobileNumber;
    private String address;
    private List<String> consumerNumbers;
    private String primaryConsumerNumber;
    private String message;

    public CustomerProfileResponse() {
    }

    public CustomerProfileResponse(Long customerId, String fullName, String email,
                                   String mobileNumber, String address,
                                   List<String> consumerNumbers, String primaryConsumerNumber,
                                   String message) {
        this.customerId = customerId;
        this.fullName = fullName;
        this.email = email;
        this.mobileNumber = mobileNumber;
        this.address = address;
        this.consumerNumbers = consumerNumbers;
        this.primaryConsumerNumber = primaryConsumerNumber;
        this.message = message;
    }

    public Long getCustomerId() {
        return customerId;
    }

    public String getFullName() {
        return fullName;
    }

    public String getEmail() {
        return email;
    }

    public String getMobileNumber() {
        return mobileNumber;
    }

    public String getAddress() {
        return address;
    }

    public List<String> getConsumerNumbers() {
        return consumerNumbers;
    }

    public String getPrimaryConsumerNumber() {
        return primaryConsumerNumber;
    }

    public String getMessage() {
        return message;
    }
}
