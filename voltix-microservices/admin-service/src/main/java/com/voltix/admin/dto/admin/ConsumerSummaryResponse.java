

package com.voltix.admin.dto.admin;

public class ConsumerSummaryResponse {

    private String consumerNumber;
    private String address;
    private String contactEmail;
    private String contactMobile;
    private String customerType;
    private String connectionType;
    private String connectionStatus;

    public ConsumerSummaryResponse() {
    }

    public ConsumerSummaryResponse(String consumerNumber, String address, String contactEmail,
                                   String contactMobile, String customerType,
                                   String connectionType, String connectionStatus) {
        this.consumerNumber = consumerNumber;
        this.address = address;
        this.contactEmail = contactEmail;
        this.contactMobile = contactMobile;
        this.customerType = customerType;
        this.connectionType = connectionType;
        this.connectionStatus = connectionStatus;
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

    public String getConnectionStatus() {
        return connectionStatus;
    }
}