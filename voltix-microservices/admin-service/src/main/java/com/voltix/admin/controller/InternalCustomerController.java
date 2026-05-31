package com.voltix.admin.controller;

import com.voltix.admin.dto.auth.CreateCustomerInternalRequest;
import com.voltix.admin.dto.auth.CustomerInfoResponse;
import com.voltix.admin.entity.ConnectionStatus;
import com.voltix.admin.entity.ConnectionType;
import com.voltix.admin.entity.Consumer;
import com.voltix.admin.entity.Customer;
import com.voltix.admin.entity.CustomerType;
import com.voltix.admin.repository.ConsumerRepository;
import com.voltix.admin.repository.CustomerRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/internal")
public class InternalCustomerController {

    private final CustomerRepository customerRepository;
    private final ConsumerRepository consumerRepository;

    public InternalCustomerController(CustomerRepository customerRepository,
                                      ConsumerRepository consumerRepository) {
        this.customerRepository = customerRepository;
        this.consumerRepository = consumerRepository;
    }

    @GetMapping("/customers/by-user/{username}")
    public ResponseEntity<CustomerInfoResponse> getCustomerByUsername(@PathVariable String username) {
        Customer customer = customerRepository.findByUsername(username).orElse(null);
        if (customer == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(toCustomerInfo(customer));
    }

    @GetMapping("/customers/{customerId}")
    public ResponseEntity<CustomerInfoResponse> getCustomerById(@PathVariable Long customerId) {
        Customer customer = customerRepository.findById(customerId).orElse(null);
        if (customer == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(toCustomerInfo(customer));
    }

    @GetMapping("/customers/by-email/{email}")
    public ResponseEntity<CustomerInfoResponse> getCustomerByEmail(@PathVariable String email) {
        Customer customer = customerRepository.findByEmail(email).orElse(null);
        if (customer == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(toCustomerInfo(customer));
    }

    @GetMapping("/customers/exists-email")
    public ResponseEntity<Boolean> existsByEmail(@RequestParam String email) {
        return ResponseEntity.ok(customerRepository.existsByEmail(email));
    }

    @PostMapping("/customers")
    public ResponseEntity<CustomerInfoResponse> createCustomer(@RequestBody CreateCustomerInternalRequest request) {
        CustomerType customerType;
        try {
            customerType = CustomerType.valueOf(request.getCustomerType().toUpperCase());
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }

        Customer customer = new Customer(
                request.getUsername(),
                request.getFullName(),
                request.getAddress(),
                request.getEmail(),
                request.getMobileNumber(),
                customerType,
                request.getElectricalSection()
        );

        Customer savedCustomer = customerRepository.save(customer);

        // Create consumer
        String connectionTypeStr = request.getConnectionType();
        ConnectionType connectionType;
        try {
            connectionType = ConnectionType.valueOf(connectionTypeStr.toUpperCase());
        } catch (Exception e) {
            connectionType = customerType == CustomerType.RESIDENTIAL
                    ? ConnectionType.DOMESTIC : ConnectionType.COMMERCIAL;
        }

        Consumer consumer = new Consumer(
                request.getConsumerNumber(),
                savedCustomer,
                request.getAddress(),
                request.getEmail(),
                request.getMobileNumber(),
                customerType,
                connectionType,
                ConnectionStatus.ACTIVE
        );

        consumerRepository.save(consumer);

        return ResponseEntity.ok(toCustomerInfo(savedCustomer));
    }

    @GetMapping("/consumers/by-customer/{customerId}")
    public ResponseEntity<List<ConsumerInfoResponse>> getConsumersByCustomerId(@PathVariable Long customerId) {
        Customer customer = customerRepository.findById(customerId).orElse(null);
        if (customer == null) {
            return ResponseEntity.ok(List.of());
        }
        List<ConsumerInfoResponse> consumers = consumerRepository.findByCustomer(customer)
                .stream()
                .map(this::toConsumerInfo)
                .collect(Collectors.toList());
        return ResponseEntity.ok(consumers);
    }

    @GetMapping("/consumers/by-number/{consumerNumber}")
    public ResponseEntity<ConsumerInfoResponse> getConsumerByNumber(@PathVariable String consumerNumber) {
        Consumer consumer = consumerRepository.findById(consumerNumber).orElse(null);
        if (consumer == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(toConsumerInfo(consumer));
    }

    @GetMapping("/consumers/exists/{consumerNumber}")
    public ResponseEntity<Boolean> consumerExists(@PathVariable String consumerNumber) {
        return ResponseEntity.ok(consumerRepository.existsByConsumerNumber(consumerNumber));
    }

    private CustomerInfoResponse toCustomerInfo(Customer customer) {
        CustomerInfoResponse response = new CustomerInfoResponse();
        response.setCustomerId(customer.getCustomerId());
        response.setUsername(customer.getUsername());
        response.setFullName(customer.getFullName());
        response.setEmail(customer.getEmail());
        response.setMobileNumber(customer.getMobileNumber());
        response.setAddress(customer.getAddress());
        response.setElectricalSection(customer.getElectricalSection());
        response.setCustomerType(customer.getCustomerType().name());
        return response;
    }

    private ConsumerInfoResponse toConsumerInfo(Consumer consumer) {
        ConsumerInfoResponse response = new ConsumerInfoResponse();
        response.setConsumerNumber(consumer.getConsumerNumber());
        response.setCustomerId(consumer.getCustomer().getCustomerId());
        response.setCustomerName(consumer.getCustomer().getFullName());
        response.setAddress(consumer.getAddress());
        response.setContactEmail(consumer.getContactEmail());
        response.setContactMobile(consumer.getContactMobile());
        response.setCustomerType(consumer.getCustomerType().name());
        response.setConnectionType(consumer.getConnectionType().name());
        response.setConnectionStatus(consumer.getConnectionStatus().name());
        response.setElectricalSection(consumer.getCustomer().getElectricalSection());
        return response;
    }

    // Inner response class for consumers
    public static class ConsumerInfoResponse {
        private String consumerNumber;
        private Long customerId;
        private String customerName;
        private String address;
        private String contactEmail;
        private String contactMobile;
        private String customerType;
        private String connectionType;
        private String connectionStatus;
        private String electricalSection;

        public String getConsumerNumber() { return consumerNumber; }
        public void setConsumerNumber(String consumerNumber) { this.consumerNumber = consumerNumber; }
        public Long getCustomerId() { return customerId; }
        public void setCustomerId(Long customerId) { this.customerId = customerId; }
        public String getCustomerName() { return customerName; }
        public void setCustomerName(String customerName) { this.customerName = customerName; }
        public String getAddress() { return address; }
        public void setAddress(String address) { this.address = address; }
        public String getContactEmail() { return contactEmail; }
        public void setContactEmail(String contactEmail) { this.contactEmail = contactEmail; }
        public String getContactMobile() { return contactMobile; }
        public void setContactMobile(String contactMobile) { this.contactMobile = contactMobile; }
        public String getCustomerType() { return customerType; }
        public void setCustomerType(String customerType) { this.customerType = customerType; }
        public String getConnectionType() { return connectionType; }
        public void setConnectionType(String connectionType) { this.connectionType = connectionType; }
        public String getConnectionStatus() { return connectionStatus; }
        public void setConnectionStatus(String connectionStatus) { this.connectionStatus = connectionStatus; }
        public String getElectricalSection() { return electricalSection; }
        public void setElectricalSection(String electricalSection) { this.electricalSection = electricalSection; }
    }
}
