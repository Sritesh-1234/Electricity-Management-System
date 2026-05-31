

package com.voltix.admin.dto.admin;

public class UpdateConsumerRequest {

    private String fullName;
    private String address;
    private String contactEmail;
    private String contactMobile;
    private String customerType;

    public UpdateConsumerRequest() {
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

    public void setFullName(String fullName) {
        this.fullName = fullName;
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
}