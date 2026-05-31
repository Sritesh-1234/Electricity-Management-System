
package com.voltix.customer.dto.customer;

import java.math.BigDecimal;
import java.util.List;

public class CustomerBillListResponse {

    private List<CustomerBillViewResponse> bills;
    private BigDecimal totalPayableAmount;
    private String message;

    public CustomerBillListResponse() {
    }

    public CustomerBillListResponse(List<CustomerBillViewResponse> bills,
                                    BigDecimal totalPayableAmount,
                                    String message) {
        this.bills = bills;
        this.totalPayableAmount = totalPayableAmount;
        this.message = message;
    }

    public List<CustomerBillViewResponse> getBills() {
        return bills;
    }

    public BigDecimal getTotalPayableAmount() {
        return totalPayableAmount;
    }

    public String getMessage() {
        return message;
    }
}