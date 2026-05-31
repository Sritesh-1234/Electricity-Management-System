
package com.voltix.admin.dto.admin;

public class AddConsumerRequest {

    private Long customerId;
    private String consumerNumber;
    private String address;
    private String contactEmail;
    private String contactMobile;
    private String customerType;
    private String connectionType;

    public AddConsumerRequest() {
    }

    public Long getCustomerId() {
        return customerId;
    }

    public String getConsumerNumber() {
        return consumerNumber;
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

    public String getConnectionType() {
        return connectionType;
    }

    public void setCustomerId(Long customerId) {
        this.customerId = customerId;
    }

    public void setConsumerNumber(String consumerNumber) {
        this.consumerNumber = consumerNumber;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public void setContactEmail(String contactEmail) {
        this.contactEmail = contactEmail;
    }

    public void setContactMobile(String contactMobile) {
        this.contactMobile = contactMobile;
    }

    public void setCustomerType(String customerType) {
        this.customerType = customerType;
    }

    public void setConnectionType(String connectionType) {
        this.connectionType = connectionType;
    }
}