package com.voltix.payment.feign;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;

import java.util.Map;

@FeignClient(name = "admin-service")
public interface AdminServiceClient {

    @GetMapping("/internal/customers/by-user/{username}")
    CustomerInfoResponse getCustomerByUsername(@PathVariable("username") String username);

    @GetMapping("/internal/customers/{customerId}")
    CustomerInfoResponse getCustomerById(@PathVariable("customerId") Long customerId);

    @GetMapping("/internal/bills/{billId}")
    BillInfoResponse getBillById(@PathVariable("billId") Long billId);

    @PutMapping("/internal/bills/{billId}/mark-paid")
    void markBillAsPaid(@PathVariable("billId") Long billId, @RequestBody Map<String, String> paymentInfo);

    @GetMapping("/internal/bills/{billId}/pdf")
    byte[] getBillPdf(@PathVariable("billId") Long billId);

    // Inner response classes
    class CustomerInfoResponse {
        private Long customerId;
        private String username;
        private String fullName;
        private String email;
        private String mobileNumber;
        private String address;
        private String electricalSection;
        private String customerType;

        public Long getCustomerId() { return customerId; }
        public void setCustomerId(Long customerId) { this.customerId = customerId; }
        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }
        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getMobileNumber() { return mobileNumber; }
        public void setMobileNumber(String mobileNumber) { this.mobileNumber = mobileNumber; }
        public String getAddress() { return address; }
        public void setAddress(String address) { this.address = address; }
        public String getElectricalSection() { return electricalSection; }
        public void setElectricalSection(String electricalSection) { this.electricalSection = electricalSection; }
        public String getCustomerType() { return customerType; }
        public void setCustomerType(String customerType) { this.customerType = customerType; }
    }

    class BillInfoResponse {
        private Long billId;
        private String consumerNumber;
        private String billingPeriod;
        private String billDate;
        private String dueDate;
        private String disconnectionDate;
        private java.math.BigDecimal billAmount;
        private java.math.BigDecimal lateFee;
        private java.math.BigDecimal dueAmount;
        private String paymentStatus;
        private String paymentDate;
        private String modeOfPayment;
        private Long customerId;

        public Long getBillId() { return billId; }
        public void setBillId(Long billId) { this.billId = billId; }
        public String getConsumerNumber() { return consumerNumber; }
        public void setConsumerNumber(String consumerNumber) { this.consumerNumber = consumerNumber; }
        public String getBillingPeriod() { return billingPeriod; }
        public void setBillingPeriod(String billingPeriod) { this.billingPeriod = billingPeriod; }
        public String getBillDate() { return billDate; }
        public void setBillDate(String billDate) { this.billDate = billDate; }
        public String getDueDate() { return dueDate; }
        public void setDueDate(String dueDate) { this.dueDate = dueDate; }
        public String getDisconnectionDate() { return disconnectionDate; }
        public void setDisconnectionDate(String disconnectionDate) { this.disconnectionDate = disconnectionDate; }
        public java.math.BigDecimal getBillAmount() { return billAmount; }
        public void setBillAmount(java.math.BigDecimal billAmount) { this.billAmount = billAmount; }
        public java.math.BigDecimal getLateFee() { return lateFee; }
        public void setLateFee(java.math.BigDecimal lateFee) { this.lateFee = lateFee; }
        public java.math.BigDecimal getDueAmount() { return dueAmount; }
        public void setDueAmount(java.math.BigDecimal dueAmount) { this.dueAmount = dueAmount; }
        public String getPaymentStatus() { return paymentStatus; }
        public void setPaymentStatus(String paymentStatus) { this.paymentStatus = paymentStatus; }
        public String getPaymentDate() { return paymentDate; }
        public void setPaymentDate(String paymentDate) { this.paymentDate = paymentDate; }
        public String getModeOfPayment() { return modeOfPayment; }
        public void setModeOfPayment(String modeOfPayment) { this.modeOfPayment = modeOfPayment; }
        public Long getCustomerId() { return customerId; }
        public void setCustomerId(Long customerId) { this.customerId = customerId; }
    }
}
