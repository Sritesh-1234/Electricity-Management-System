
package com.voltix.customer.dto.customer;

import java.util.List;

public class CustomerBillHistoryResponse {

    private List<CustomerBillHistoryItemResponse> bills;
    private String message;

    public CustomerBillHistoryResponse() {
    }

    public CustomerBillHistoryResponse(List<CustomerBillHistoryItemResponse> bills, String message) {
        this.bills = bills;
        this.message = message;
    }

    public List<CustomerBillHistoryItemResponse> getBills() {
        return bills;
    }

    public String getMessage() {
        return message;
    }
}