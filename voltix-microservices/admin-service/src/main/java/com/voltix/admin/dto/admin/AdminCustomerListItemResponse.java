

package com.voltix.admin.dto.admin;

import java.util.List;

public class AdminCustomerListItemResponse {

    private Long customerId;
    private String customerDisplayId;
    private String customerName;
    private String email;
    private String phone;
    private String customerType;
    private String electricalSection;
    private List<String> consumerNumbers;

    public AdminCustomerListItemResponse() {
    }

    public AdminCustomerListItemResponse(Long customerId, String customerDisplayId, String customerName,
                                         String email, String phone, String customerType,
                                         String electricalSection, List<String> consumerNumbers) {
        this.customerId = customerId;
        this.customerDisplayId = customerDisplayId;
        this.customerName = customerName;
        this.email = email;
        this.phone = phone;
        this.customerType = customerType;
        this.electricalSection = electricalSection;
        this.consumerNumbers = consumerNumbers;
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

    public String getEmail() {
        return email;
    }

    public String getPhone() {
        return phone;
    }

    public String getCustomerType() {
        return customerType;
    }

    public String getElectricalSection() {
        return electricalSection;
    }

    public List<String> getConsumerNumbers() {
        return consumerNumbers;
    }
}
