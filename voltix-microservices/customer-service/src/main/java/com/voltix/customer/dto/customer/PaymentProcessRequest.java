
package com.voltix.customer.dto.customer;

import java.util.List;

public class PaymentProcessRequest {

    private List<Long> billIds;
    private String paymentMethod;

    private String cardNumber;
    private String expiryDate;
    private String cvv;
    private String cardholderName;

    public PaymentProcessRequest() {
    }

    public List<Long> getBillIds() {
        return billIds;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public String getCardNumber() {
        return cardNumber;
    }

    public String getExpiryDate() {
        return expiryDate;
    }

    public String getCvv() {
        return cvv;
    }

    public String getCardholderName() {
        return cardholderName;
    }

    public void setBillIds(List<Long> billIds) {
        this.billIds = billIds;
    }

    public void setPaymentMethod(String paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    public void setCardNumber(String cardNumber) {
        this.cardNumber = cardNumber;
    }

    public void setExpiryDate(String expiryDate) {
        this.expiryDate = expiryDate;
    }

    public void setCvv(String cvv) {
        this.cvv = cvv;
    }

    public void setCardholderName(String cardholderName) {
        this.cardholderName = cardholderName;
    }
}