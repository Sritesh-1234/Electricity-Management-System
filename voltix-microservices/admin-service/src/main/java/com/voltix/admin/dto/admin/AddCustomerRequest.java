
package com.voltix.admin.dto.admin;

public class AddCustomerRequest {

    private String fullName;
    private String address;
    private String consumerNumber;
    private String phone;
    private String email;
    private String customerType;
    private String electricalSection;
    private String username;

    public AddCustomerRequest() {
    }

    public String getFullName() {
        return fullName;
    }

    public String getAddress() {
        return address;
    }

    public String getConsumerNumber() {
        return consumerNumber;
    }

    public String getPhone() {
        return phone;
    }

    public String getEmail() {
        return email;
    }

    public String getCustomerType() {
        return customerType;
    }

    public String getElectricalSection() {
        return electricalSection;
    }

    public String getUsername() {
        return username;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public void setConsumerNumber(String consumerNumber) {
        this.consumerNumber = consumerNumber;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public void setCustomerType(String customerType) {
        this.customerType = customerType;
    }

    public void setElectricalSection(String electricalSection) {
        this.electricalSection = electricalSection;
    }

    public void setUsername(String username) {
        this.username = username;
    }
}