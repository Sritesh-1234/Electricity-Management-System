

package com.voltix.admin.dto.admin;

public class ConsumerListItemResponse {

    private String consumerNumber;
    private Long customerId;
    private String customerName;
    private String customerType;
    private String electricalSection;
    private String connectionType;
    private String connectionStatus;
    private String contactEmail;
    private String contactMobile;
    private String address;

    public ConsumerListItemResponse() {
    }

    public ConsumerListItemResponse(String consumerNumber, Long customerId, String customerName,
                                    String customerType, String electricalSection,
                                    String connectionType, String connectionStatus,
                                    String contactEmail, String contactMobile, String address) {
        this.consumerNumber = consumerNumber;
        this.customerId = customerId;
        this.customerName = customerName;
        this.customerType = customerType;
        this.electricalSection = electricalSection;
        this.connectionType = connectionType;
        this.connectionStatus = connectionStatus;
        this.contactEmail = contactEmail;
        this.contactMobile = contactMobile;
        this.address = address;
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

    public String getCustomerType() {
        return customerType;
    }

    public String getElectricalSection() {
        return electricalSection;
    }

    public String getConnectionType() {
        return connectionType;
    }

    public String getConnectionStatus() {
        return connectionStatus;
    }

    public String getContactEmail() {
        return contactEmail;
    }

    public String getContactMobile() {
        return contactMobile;
    }

    public String getAddress() {
        return address;
    }
}