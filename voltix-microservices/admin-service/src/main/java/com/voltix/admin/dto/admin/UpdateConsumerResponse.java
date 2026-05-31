

package com.voltix.admin.dto.admin;

public class UpdateConsumerResponse {

    private Long customerId;
    private String consumerNumber;
    private String fullName;
    private String address;
    private String contactEmail;
    private String contactMobile;
    private String customerType;
    private String message;

    public UpdateConsumerResponse() {
    }

    public UpdateConsumerResponse(Long customerId, String consumerNumber, String fullName,
                                  String address, String contactEmail, String contactMobile,
                                  String customerType, String message) {
        this.customerId = customerId;
        this.consumerNumber = consumerNumber;
        this.fullName = fullName;
        this.address = address;
        this.contactEmail = contactEmail;
        this.contactMobile = contactMobile;
        this.customerType = customerType;
        this.message = message;
    }

    public Long getCustomerId() {
        return customerId;
    }

    public String getConsumerNumber() {
        return consumerNumber;
    }

    public String getFullName() {
        return fullName;
    }

    public String getAddress() {
        return address;
    }

    public String getContactEmail() {
        return contactEmail;
    }

    public String getContactMobile() {
        return contactMobile;
    }

    public String getCustomerType() {
        return customerType;
    }

    public String getMessage() {
        return message;
    }
}