package com.voltix.customer.feign;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@FeignClient(name = "admin-service")
public interface AdminServiceClient {

    // Customer endpoints
    @GetMapping("/internal/customers/by-user/{username}")
    Map<String, Object> getCustomerByUsername(@PathVariable("username") String username);

    @GetMapping("/internal/customers/{customerId}")
    Map<String, Object> getCustomerById(@PathVariable("customerId") Long customerId);

    @GetMapping("/internal/customers/exists-email")
    Boolean existsByEmail(@RequestParam("email") String email);

    @PostMapping("/internal/customers")
    Map<String, Object> createCustomer(@RequestBody Map<String, Object> request);

    // Consumer endpoints
    @GetMapping("/internal/consumers/by-customer/{customerId}")
    List<Map<String, Object>> getConsumersByCustomerId(@PathVariable("customerId") Long customerId);

    @GetMapping("/internal/consumers/by-number/{consumerNumber}")
    Map<String, Object> getConsumerByNumber(@PathVariable("consumerNumber") String consumerNumber);

    @GetMapping("/internal/consumers/exists/{consumerNumber}")
    Boolean consumerExists(@PathVariable("consumerNumber") String consumerNumber);

    // Bill endpoints
    @GetMapping("/internal/bills/by-consumer/{consumerNumber}")
    List<Map<String, Object>> getBillsByConsumer(@PathVariable("consumerNumber") String consumerNumber);

    @GetMapping("/internal/bills/{billId}")
    Map<String, Object> getBillById(@PathVariable("billId") Long billId);

    @GetMapping("/internal/bills/{billId}/pdf")
    byte[] getBillPdf(@PathVariable("billId") Long billId);

    @GetMapping("/internal/bills/unpaid/by-customer/{customerId}")
    List<Map<String, Object>> getUnpaidBillsByCustomerId(@PathVariable("customerId") Long customerId);

    @GetMapping("/internal/bills/by-customer/{customerId}")
    List<Map<String, Object>> getBillsByCustomerId(@PathVariable("customerId") Long customerId);

    // Complaint endpoints
    @PostMapping("/internal/complaints")
    Map<String, Object> registerComplaint(@RequestBody Map<String, Object> request);

    @GetMapping("/internal/complaints/by-customer/{customerId}")
    List<Map<String, Object>> getComplaintsByCustomerId(@PathVariable("customerId") Long customerId);

    @GetMapping("/internal/complaints/{complaintId}")
    Map<String, Object> getComplaintById(@PathVariable("complaintId") String complaintId);

    @GetMapping("/internal/complaints/categories")
    Map<String, Object> getComplaintCategories(@RequestParam("complaintType") String complaintType);

    // Customer profile update
    @PutMapping("/internal/customers/{customerId}/profile")
    Map<String, Object> updateCustomerProfile(@PathVariable("customerId") Long customerId, 
                                                @RequestBody Map<String, Object> request);
}
