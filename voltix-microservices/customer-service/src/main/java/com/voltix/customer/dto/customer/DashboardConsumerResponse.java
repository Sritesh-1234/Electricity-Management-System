

package com.voltix.customer.dto.customer;

public class DashboardConsumerResponse {

    private String consumerNumber;
    private String address;
    private String customerType;
    private String connectionType;
    private String connectionStatus;

    public DashboardConsumerResponse() {
    }

    public DashboardConsumerResponse(String consumerNumber, String address,
                                     String customerType, String connectionType,
                                     String connectionStatus) {
        this.consumerNumber = consumerNumber;
        this.address = address;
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