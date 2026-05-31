

package com.voltix.admin.dto.admin;

import java.util.List;

public class AddConsumerResponse {

    private Long customerId;
    private String customerName;
    private String addedConsumerNumber;
    private List<ConsumerSummaryResponse> linkedConsumers;
    private String message;

    public AddConsumerResponse() {
    }

    public AddConsumerResponse(Long customerId, String customerName, String addedConsumerNumber,
                               List<ConsumerSummaryResponse> linkedConsumers, String message) {
        this.customerId = customerId;
        this.customerName = customerName;
        this.addedConsumerNumber = addedConsumerNumber;
        this.linkedConsumers = linkedConsumers;
        this.message = message;
    }

    public Long getCustomerId() {
        return customerId;
    }

    public String getCustomerName() {
        return customerName;
    }

    public String getAddedConsumerNumber() {
        return addedConsumerNumber;
    }

    public List<ConsumerSummaryResponse> getLinkedConsumers() {
        return linkedConsumers;
    }

    public String getMessage() {
        return message;
    }
}
