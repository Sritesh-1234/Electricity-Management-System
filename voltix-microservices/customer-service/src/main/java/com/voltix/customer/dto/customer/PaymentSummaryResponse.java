

package com.voltix.customer.dto.customer;

import java.math.BigDecimal;
import java.util.List;

public class PaymentSummaryResponse {

    private List<PaymentSummaryBillResponse> selectedBills;
    private BigDecimal totalAmount;
    private String paymentMethod;
    private String message;

    public PaymentSummaryResponse() {
    }

    public PaymentSummaryResponse(List<PaymentSummaryBillResponse> selectedBills,
                                  BigDecimal totalAmount,
                                  String paymentMethod,
                                  String message) {
        this.selectedBills = selectedBills;
        this.totalAmount = totalAmount;
        this.paymentMethod = paymentMethod;
        this.message = message;
    }

    public List<PaymentSummaryBillResponse> getSelectedBills() {
        return selectedBills;
    }

    public BigDecimal getTotalAmount() {
        return totalAmount;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public String getMessage() {
        return message;
    }
}