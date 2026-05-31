

package com.voltix.admin.dto.admin;

import java.util.List;

public class AdminCustomerListResponse {

    private List<AdminCustomerListItemResponse> customers;
    private String message;

    public AdminCustomerListResponse() {
    }

    public AdminCustomerListResponse(List<AdminCustomerListItemResponse> customers, String message) {
        this.customers = customers;
        this.message = message;
    }

    public List<AdminCustomerListItemResponse> getCustomers() {
        return customers;
    }

    public String getMessage() {
        return message;
    }
}
