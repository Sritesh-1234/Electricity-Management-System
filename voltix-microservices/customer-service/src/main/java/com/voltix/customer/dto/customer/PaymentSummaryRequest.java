
package com.voltix.customer.dto.customer;

import java.util.List;

public class PaymentSummaryRequest {

    private List<Long> billIds;
    private String paymentMethod;

    public PaymentSummaryRequest() {
    }

    public List<Long> getBillIds() {
        return billIds;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public void setBillIds(List<Long> billIds) {
        this.billIds = billIds;
    }

    public void setPaymentMethod(String paymentMethod) {
        this.paymentMethod = paymentMethod;
    }
}