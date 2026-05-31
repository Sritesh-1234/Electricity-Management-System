

package com.voltix.customer.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.voltix.customer.dto.auth.CustomerSelfRegistrationRequest;
import com.voltix.customer.dto.auth.CustomerSelfRegistrationResponse;
import com.voltix.customer.service.CustomerSelfRegistrationService;

@RestController
@RequestMapping("/api/auth/customer")
@CrossOrigin(origins = "http://localhost:4200")
public class CustomerSelfRegistrationController {

    private final CustomerSelfRegistrationService customerSelfRegistrationService;

    public CustomerSelfRegistrationController(CustomerSelfRegistrationService customerSelfRegistrationService) {
        this.customerSelfRegistrationService = customerSelfRegistrationService;
    }

    @PostMapping("/register")
    public ResponseEntity<CustomerSelfRegistrationResponse> registerCustomer(
            @RequestBody CustomerSelfRegistrationRequest request) {

        CustomerSelfRegistrationResponse response =
                customerSelfRegistrationService.registerCustomer(request);

        return ResponseEntity.ok(response);
    }
}