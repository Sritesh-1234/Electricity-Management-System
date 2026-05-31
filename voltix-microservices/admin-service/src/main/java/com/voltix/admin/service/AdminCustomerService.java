package com.voltix.admin.service;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.voltix.admin.dto.admin.AddConsumerRequest;
import com.voltix.admin.dto.admin.AddConsumerResponse;
import com.voltix.admin.dto.admin.AddCustomerRequest;
import com.voltix.admin.dto.admin.AddCustomerResponse;
import com.voltix.admin.dto.admin.AdminCustomerListItemResponse;
import com.voltix.admin.dto.admin.AdminCustomerListResponse;
import com.voltix.admin.dto.admin.ConsumerListItemResponse;
import com.voltix.admin.dto.admin.ConsumerListResponse;
import com.voltix.admin.dto.admin.ConsumerSummaryResponse;
import com.voltix.admin.dto.admin.UpdateConnectionStatusRequest;
import com.voltix.admin.dto.admin.UpdateConnectionStatusResponse;
import com.voltix.admin.dto.admin.UpdateConsumerRequest;
import com.voltix.admin.dto.admin.UpdateConsumerResponse;
import com.voltix.admin.dto.admin.ValidateConsumerResponse;
import com.voltix.admin.entity.ConnectionStatus;
import com.voltix.admin.entity.ConnectionType;
import com.voltix.admin.entity.Consumer;
import com.voltix.admin.entity.Customer;
import com.voltix.admin.entity.CustomerType;
import com.voltix.admin.exception.BadRequestException;
import com.voltix.admin.exception.DuplicateResourceException;
import com.voltix.admin.exception.ResourceNotFoundException;
import com.voltix.admin.feign.AuthServiceClient;
import com.voltix.admin.dto.internal.CreateUserRequest;
import com.voltix.admin.dto.internal.UserResponse;
import com.voltix.admin.repository.ConsumerRepository;
import com.voltix.admin.repository.CustomerRepository;
import com.voltix.admin.util.ConsumerNumberUtil;
import com.voltix.admin.util.PasswordUtil;
import com.voltix.admin.util.ValidationUtil;

@Service
public class AdminCustomerService {

    private final CustomerRepository customerRepository;
    private final ConsumerRepository consumerRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;
    private final AuthServiceClient authServiceClient;

    public AdminCustomerService(CustomerRepository customerRepository,
                                ConsumerRepository consumerRepository,
                                PasswordEncoder passwordEncoder,
                                EmailService emailService,
                                AuthServiceClient authServiceClient) {
        this.customerRepository = customerRepository;
        this.consumerRepository = consumerRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
        this.authServiceClient = authServiceClient;
    }
    
    public AdminCustomerListResponse listCustomers() {

        List<AdminCustomerListItemResponse> customers = customerRepository.findAll(
                        Sort.by("customerId").ascending())
                .stream()
                .map(this::mapToAdminCustomerListItem)
                .collect(Collectors.toList());

        String message = customers.isEmpty()
                ? "No customers found."
                : "Customers fetched successfully.";

        return new AdminCustomerListResponse(customers, message);
    }

    private AdminCustomerListItemResponse mapToAdminCustomerListItem(Customer customer) {

        List<String> consumerNumbers = consumerRepository.findByCustomer(customer)
                .stream()
                .map(Consumer::getConsumerNumber)
                .collect(Collectors.toList());

        return new AdminCustomerListItemResponse(
                customer.getCustomerId(),
                formatCustomerDisplayId(customer.getCustomerId()),
                customer.getFullName(),
                customer.getEmail(),
                customer.getMobileNumber(),
                formatCustomerType(customer.getCustomerType().name()),
                customer.getElectricalSection(),
                consumerNumbers
        );
    }

    public ValidateConsumerResponse validateConsumer(String consumerNumber) {

        if (!ValidationUtil.isValidConsumerNumber(consumerNumber)) {
            throw new BadRequestException("Please enter a valid Consumer Number.");
        }

        Consumer consumer = consumerRepository.findById(consumerNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Consumer No does not exist in the system."));

        Customer customer = consumer.getCustomer();

        return new ValidateConsumerResponse(
                true,
                consumer.getConsumerNumber(),
                customer.getCustomerId(),
                formatCustomerDisplayId(customer.getCustomerId()),
                customer.getFullName(),
                formatCustomerType(consumer.getCustomerType().name()),
                consumer.getAddress(),
                consumer.getConnectionStatus().name(),
                "Consumer found."
        );
    }

    private String formatCustomerDisplayId(Long customerId) {
        return "CUS" + String.format("%05d", customerId);
    }

    private String formatCustomerType(String customerType) {
        if (customerType == null || customerType.isEmpty()) {
            return customerType;
        }

        return customerType.substring(0, 1).toUpperCase()
                + customerType.substring(1).toLowerCase();
    }

    @Transactional
    public AddCustomerResponse addCustomer(AddCustomerRequest request) {

        validateAddCustomerRequest(request);

        // Check username via auth-service Feign
        try {
            boolean userExists = authServiceClient.userExists(request.getUsername());
            if (userExists) {
                throw new DuplicateResourceException("User ID already exists. Please choose a different User ID.");
            }
        } catch (DuplicateResourceException e) {
            throw e;
        } catch (Exception e) {
            // auth-service might not be available
        }

        if (customerRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("Email already exists.");
        }

        if (consumerRepository.existsByConsumerNumber(request.getConsumerNumber())) {
            throw new DuplicateResourceException("Consumer Number already exists.");
        }

        CustomerType customerType = parseCustomerType(request.getCustomerType());

        String defaultPassword = PasswordUtil.generateDefaultPassword(
                request.getFullName(),
                request.getPhone()
        );

        // Create user in auth-service via Feign
        CreateUserRequest createUserRequest = new CreateUserRequest(
                request.getUsername(),
                passwordEncoder.encode(defaultPassword),
                "CUSTOMER"
        );

        try {
            authServiceClient.createUser(createUserRequest);
        } catch (Exception e) {
            throw new BadRequestException("Failed to create user account: " + e.getMessage());
        }

        Customer customer = new Customer(
                request.getUsername(),
                request.getFullName(),
                request.getAddress(),
                request.getEmail(),
                request.getPhone(),
                customerType,
                request.getElectricalSection()
        );

        Customer savedCustomer = customerRepository.save(customer);

        ConnectionType connectionType =
                customerType == CustomerType.RESIDENTIAL
                        ? ConnectionType.DOMESTIC
                        : ConnectionType.COMMERCIAL;

        Consumer consumer = new Consumer(
                request.getConsumerNumber(),
                savedCustomer,
                request.getAddress(),
                request.getEmail(),
                request.getPhone(),
                customerType,
                connectionType,
                ConnectionStatus.ACTIVE
        );

        consumerRepository.save(consumer);

        emailService.sendDefaultPasswordEmail(
                savedCustomer.getEmail(),
                savedCustomer.getFullName(),
                request.getUsername(),
                defaultPassword
        );

        return new AddCustomerResponse(
                savedCustomer.getCustomerId(),
                savedCustomer.getFullName(),
                savedCustomer.getEmail(),
                consumer.getConsumerNumber(),
                defaultPassword,
                "Customer added successfully. Please add one or more Consumer Nos to complete the setup."
        );
    }

    @Transactional
    public AddConsumerResponse addConsumer(AddConsumerRequest request) {

        validateAddConsumerRequest(request);

        Customer customer = customerRepository.findById(request.getCustomerId())
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found. Please add the customer first."));

        final String consumerNumber;
        try {
            consumerNumber = ConsumerNumberUtil.resolveConsumerNumber(
                    request.getConsumerNumber(),
                    consumerRepository::existsByConsumerNumber
            );
        } catch (IllegalArgumentException ex) {
            throw new BadRequestException("Please enter a valid Consumer Number.");
        } catch (IllegalStateException ex) {
            throw new BadRequestException("Unable to generate a unique consumer number. Please try again.");
        }

        if (consumerRepository.existsByConsumerNumber(consumerNumber)) {
            throw new DuplicateResourceException("Consumer No already exists.");
        }

        CustomerType customerType = parseCustomerType(request.getCustomerType());
        ConnectionType connectionType = parseConnectionType(request.getConnectionType());

        Consumer consumer = new Consumer(
                consumerNumber,
                customer,
                request.getAddress(),
                request.getContactEmail(),
                request.getContactMobile(),
                customerType,
                connectionType,
                ConnectionStatus.ACTIVE
        );

        consumerRepository.save(consumer);

        List<ConsumerSummaryResponse> linkedConsumers = consumerRepository.findByCustomer(customer)
                .stream()
                .map(this::mapToConsumerSummary)
                .collect(Collectors.toList());

        return new AddConsumerResponse(
                customer.getCustomerId(),
                customer.getFullName(),
                consumer.getConsumerNumber(),
                linkedConsumers,
                "Consumer No is now linked to the customer."
        );
    }

    public ConsumerListResponse getConsumers(String electricalSection,
                                             String customerType,
                                             int page,
                                             int size) {

        if (page < 0) {
            throw new BadRequestException("Page number cannot be negative.");
        }

        if (size <= 0) {
            throw new BadRequestException("Page size must be greater than zero.");
        }

        Pageable pageable = PageRequest.of(
                page,
                size,
                Sort.by("consumerNumber").ascending()
        );

        Page<Consumer> consumerPage;

        boolean hasElectricalSection = electricalSection != null && !electricalSection.trim().isEmpty();
        boolean hasCustomerType = customerType != null && !customerType.trim().isEmpty();

        if (hasElectricalSection && hasCustomerType) {
            CustomerType parsedCustomerType = parseCustomerType(customerType);

            consumerPage = consumerRepository.findByCustomer_ElectricalSectionAndCustomerType(
                    electricalSection,
                    parsedCustomerType,
                    pageable
            );

        } else if (hasElectricalSection) {

            consumerPage = consumerRepository.findByCustomer_ElectricalSection(
                    electricalSection,
                    pageable
            );

        } else if (hasCustomerType) {
            CustomerType parsedCustomerType = parseCustomerType(customerType);

            consumerPage = consumerRepository.findByCustomerType(
                    parsedCustomerType,
                    pageable
            );

        } else {
            consumerPage = consumerRepository.findAll(pageable);
        }

        List<ConsumerListItemResponse> consumers = consumerPage
                .getContent()
                .stream()
                .map(this::mapToConsumerListItem)
                .collect(Collectors.toList());

        return new ConsumerListResponse(
                consumers,
                consumerPage.getNumber(),
                consumerPage.getSize(),
                consumerPage.getTotalElements(),
                consumerPage.getTotalPages(),
                consumerPage.isLast()
        );
    }

    public ConsumerListItemResponse getConsumerByNumber(String consumerNumber) {

        if (!ValidationUtil.isValidConsumerNumber(consumerNumber)) {
            throw new BadRequestException("Please enter a valid Consumer Number.");
        }

        Consumer consumer = consumerRepository.findById(consumerNumber.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Consumer not found."));

        return mapToConsumerListItem(consumer);
    }

    public List<ConsumerListItemResponse> searchConsumers(String keyword) {

        if (keyword == null || keyword.trim().isEmpty()) {
            throw new BadRequestException("Search keyword is required.");
        }

        String trimmedKeyword = keyword.trim();

        Map<String, Consumer> resultMap = new LinkedHashMap<>();

        if (trimmedKeyword.matches("\\d+")) {

            try {
                Long customerId = Long.parseLong(trimmedKeyword);

                List<Consumer> byCustomerId = consumerRepository.findByCustomer_CustomerId(customerId);
                for (Consumer consumer : byCustomerId) {
                    resultMap.put(consumer.getConsumerNumber(), consumer);
                }

            } catch (NumberFormatException ignored) {
            }

            List<Consumer> byConsumerNumber = consumerRepository.findByConsumerNumberContaining(trimmedKeyword);
            for (Consumer consumer : byConsumerNumber) {
                resultMap.put(consumer.getConsumerNumber(), consumer);
            }
        }

        List<Consumer> byCustomerName = consumerRepository.findByCustomer_FullNameContainingIgnoreCase(trimmedKeyword);
        for (Consumer consumer : byCustomerName) {
            resultMap.put(consumer.getConsumerNumber(), consumer);
        }

        if (resultMap.isEmpty()) {
            throw new ResourceNotFoundException("No customer or consumer found for the given search value.");
        }

        return resultMap.values()
                .stream()
                .map(this::mapToConsumerListItem)
                .collect(Collectors.toList());
    }

    @Transactional
    public UpdateConsumerResponse updateConsumer(String consumerNumber, UpdateConsumerRequest request) {

        if (!ValidationUtil.isValidConsumerNumber(consumerNumber)) {
            throw new BadRequestException("Please enter a valid Consumer Number.");
        }

        validateUpdateConsumerRequest(request);

        Consumer consumer = consumerRepository.findById(consumerNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Consumer not found."));

        Customer customer = consumer.getCustomer();

        if (!customer.getEmail().equalsIgnoreCase(request.getContactEmail())) {
            customerRepository.findByEmail(request.getContactEmail())
                    .ifPresent(existingCustomer -> {
                        if (!existingCustomer.getCustomerId().equals(customer.getCustomerId())) {
                            throw new DuplicateResourceException("Email already exists.");
                        }
                    });
        }

        CustomerType customerType = parseCustomerType(request.getCustomerType());

        customer.setFullName(request.getFullName());
        customer.setAddress(request.getAddress());
        customer.setEmail(request.getContactEmail());
        customer.setMobileNumber(request.getContactMobile());
        customer.setCustomerType(customerType);

        consumer.setAddress(request.getAddress());
        consumer.setContactEmail(request.getContactEmail());
        consumer.setContactMobile(request.getContactMobile());
        consumer.setCustomerType(customerType);

        ConnectionType connectionType =
                customerType == CustomerType.RESIDENTIAL
                        ? ConnectionType.DOMESTIC
                        : ConnectionType.COMMERCIAL;

        consumer.setConnectionType(connectionType);

        customerRepository.save(customer);
        Consumer updatedConsumer = consumerRepository.save(consumer);

        return new UpdateConsumerResponse(
                customer.getCustomerId(),
                updatedConsumer.getConsumerNumber(),
                customer.getFullName(),
                updatedConsumer.getAddress(),
                updatedConsumer.getContactEmail(),
                updatedConsumer.getContactMobile(),
                updatedConsumer.getCustomerType().name(),
                "Customer details were updated successfully."
        );
    }

    @Transactional
    public UpdateConnectionStatusResponse updateConnectionStatus(
            String consumerNumber,
            UpdateConnectionStatusRequest request) {

        if (!ValidationUtil.isValidConsumerNumber(consumerNumber)) {
            throw new BadRequestException("Please enter a valid Consumer Number.");
        }

        if (request.getConnectionStatus() == null || request.getConnectionStatus().trim().isEmpty()) {
            throw new BadRequestException("Connection Status is required.");
        }

        Consumer consumer = consumerRepository.findById(consumerNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Consumer not found."));

        ConnectionStatus connectionStatus;

        try {
            connectionStatus = ConnectionStatus.valueOf(request.getConnectionStatus().toUpperCase());
        } catch (Exception e) {
            throw new BadRequestException("Invalid connection status. Allowed values are ACTIVE or INACTIVE.");
        }

        consumer.setConnectionStatus(connectionStatus);
        Consumer updatedConsumer = consumerRepository.save(consumer);

        Customer customer = updatedConsumer.getCustomer();

        String message = connectionStatus == ConnectionStatus.ACTIVE
                ? "Customer is activated/reconnected successfully."
                : "Customer is deactivated/disconnected successfully.";

        return new UpdateConnectionStatusResponse(
                updatedConsumer.getConsumerNumber(),
                customer.getCustomerId(),
                customer.getFullName(),
                updatedConsumer.getConnectionStatus().name(),
                message
        );
    }

    private void validateAddCustomerRequest(AddCustomerRequest request) {

        if (!ValidationUtil.isValidFullName(request.getFullName())) {
            throw new BadRequestException("Full Name is required and should contain only characters with maximum 50 characters.");
        }

        if (!ValidationUtil.isValidAddress(request.getAddress())) {
            throw new BadRequestException("Address is required and should meet minimum character requirements.");
        }

        if (!ValidationUtil.isValidConsumerNumber(request.getConsumerNumber())) {
            throw new BadRequestException("Please enter a valid Consumer Number.");
        }

        if (!ValidationUtil.isValidMobile(request.getPhone())) {
            throw new BadRequestException("Invalid contact number.");
        }

        if (!ValidationUtil.isValidEmail(request.getEmail())) {
            throw new BadRequestException("Incorrect email format.");
        }

        if (!ValidationUtil.isValidUsername(request.getUsername())) {
            throw new BadRequestException("User ID must be minimum 5 and maximum 20 characters.");
        }

        if (request.getCustomerType() == null || request.getCustomerType().trim().isEmpty()) {
            throw new BadRequestException("Customer Type is required.");
        }

        if (request.getElectricalSection() == null || request.getElectricalSection().trim().isEmpty()) {
            throw new BadRequestException("Electrical Section is required.");
        }
    }

    private void validateAddConsumerRequest(AddConsumerRequest request) {

        if (request.getCustomerId() == null) {
            throw new BadRequestException("Customer ID is required.");
        }

        String consumerNumber = request.getConsumerNumber() == null ? "" : request.getConsumerNumber().trim();
        if (!consumerNumber.isEmpty() && !ValidationUtil.isValidConsumerNumber(consumerNumber)) {
            throw new BadRequestException("Please enter a valid Consumer Number.");
        }

        if (!ValidationUtil.isValidAddress(request.getAddress())) {
            throw new BadRequestException("Address is required and should meet minimum character requirements.");
        }

        if (!ValidationUtil.isValidEmail(request.getContactEmail())) {
            throw new BadRequestException("Incorrect email format.");
        }

        if (!ValidationUtil.isValidMobile(request.getContactMobile())) {
            throw new BadRequestException("Invalid contact number.");
        }

        if (request.getCustomerType() == null || request.getCustomerType().trim().isEmpty()) {
            throw new BadRequestException("Customer Type is required.");
        }

        if (request.getConnectionType() == null || request.getConnectionType().trim().isEmpty()) {
            throw new BadRequestException("Connection Type is required.");
        }
    }

    private void validateUpdateConsumerRequest(UpdateConsumerRequest request) {

        if (!ValidationUtil.isValidFullName(request.getFullName())) {
            throw new BadRequestException("Full Name is required and should contain only characters with maximum 50 characters.");
        }

        if (!ValidationUtil.isValidAddress(request.getAddress())) {
            throw new BadRequestException("Address is required and should meet minimum character requirements.");
        }

        if (!ValidationUtil.isValidEmail(request.getContactEmail())) {
            throw new BadRequestException("Incorrect email format.");
        }

        if (!ValidationUtil.isValidMobile(request.getContactMobile())) {
            throw new BadRequestException("Invalid contact number.");
        }

        if (request.getCustomerType() == null || request.getCustomerType().trim().isEmpty()) {
            throw new BadRequestException("Customer Type is required.");
        }
    }

    private CustomerType parseCustomerType(String customerType) {
        try {
            return CustomerType.valueOf(customerType.toUpperCase());
        } catch (Exception e) {
            throw new BadRequestException("Invalid customer type.");
        }
    }

    private ConnectionType parseConnectionType(String connectionType) {
        try {
            return ConnectionType.valueOf(connectionType.toUpperCase());
        } catch (Exception e) {
            throw new BadRequestException("Invalid connection type.");
        }
    }

    private ConsumerSummaryResponse mapToConsumerSummary(Consumer consumer) {
        return new ConsumerSummaryResponse(
                consumer.getConsumerNumber(),
                consumer.getAddress(),
                consumer.getContactEmail(),
                consumer.getContactMobile(),
                consumer.getCustomerType().name(),
                consumer.getConnectionType().name(),
                consumer.getConnectionStatus().name()
        );
    }

    private ConsumerListItemResponse mapToConsumerListItem(Consumer consumer) {

        Customer customer = consumer.getCustomer();

        return new ConsumerListItemResponse(
                consumer.getConsumerNumber(),
                customer.getCustomerId(),
                customer.getFullName(),
                consumer.getCustomerType().name(),
                customer.getElectricalSection(),
                consumer.getConnectionType().name(),
                consumer.getConnectionStatus().name(),
                consumer.getContactEmail(),
                consumer.getContactMobile(),
                consumer.getAddress()
        );
    }
}