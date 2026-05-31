


package com.voltix.customer.dto.customer;

import java.util.List;

public class CustomerDashboardResponse {

    private String welcomeMessage;

    private Long customerId;
    private String customerName;
    private String email;
    private String mobileNumber;
    private String currentBillingAddress;

    private List<DashboardConsumerResponse> consumers;
    private LatestBillSummaryResponse latestBillSummary;
    private List<DashboardNavigationResponse> navigationOptions;

    private String message;

    public CustomerDashboardResponse() {
    }

    public CustomerDashboardResponse(String welcomeMessage, Long customerId,
                                     String customerName, String email,
                                     String mobileNumber, String currentBillingAddress,
                                     List<DashboardConsumerResponse> consumers,
                                     LatestBillSummaryResponse latestBillSummary,
                                     List<DashboardNavigationResponse> navigationOptions,
                                     String message) {
        this.welcomeMessage = welcomeMessage;
        this.customerId = customerId;
        this.customerName = customerName;
        this.email = email;
        this.mobileNumber = mobileNumber;
        this.currentBillingAddress = currentBillingAddress;
        this.consumers = consumers;
        this.latestBillSummary = latestBillSummary;
        this.navigationOptions = navigationOptions;
        this.message = message;
    }

    public String getWelcomeMessage() {
        return welcomeMessage;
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

    public String getMobileNumber() {
        return mobileNumber;
    }

    public String getCurrentBillingAddress() {
        return currentBillingAddress;
    }

    public List<DashboardConsumerResponse> getConsumers() {
        return consumers;
    }

    public LatestBillSummaryResponse getLatestBillSummary() {
        return latestBillSummary;
    }

    public List<DashboardNavigationResponse> getNavigationOptions() {
        return navigationOptions;
    }

    public String getMessage() {
        return message;
    }
}