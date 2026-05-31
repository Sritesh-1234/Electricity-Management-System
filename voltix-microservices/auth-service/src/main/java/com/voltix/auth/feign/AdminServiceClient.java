package com.voltix.auth.feign;

import com.voltix.auth.dto.auth.CustomerInfoResponse;
import com.voltix.auth.dto.auth.CreateCustomerRequest;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

@FeignClient(name = "admin-service")
public interface AdminServiceClient {
    @PostMapping("/internal/customers")
    CustomerInfoResponse createCustomer(@RequestBody CreateCustomerRequest request);
    
    @GetMapping("/internal/customers/by-user/{username}")
    CustomerInfoResponse getCustomerByUsername(@PathVariable("username") String username);
    
    @GetMapping("/internal/customers/by-email/{email}")
    CustomerInfoResponse getCustomerByEmail(@PathVariable("email") String email);
    
    @GetMapping("/internal/customers/exists-email")
    boolean existsByEmail(@RequestParam("email") String email);
}
