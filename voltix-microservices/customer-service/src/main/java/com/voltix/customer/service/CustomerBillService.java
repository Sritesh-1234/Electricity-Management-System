package com.voltix.customer.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.stream.Stream;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.voltix.customer.dto.customer.CustomerBillHistoryItemResponse;
import com.voltix.customer.dto.customer.CustomerBillHistoryResponse;
import com.voltix.customer.dto.customer.CustomerBillListResponse;
import com.voltix.customer.dto.customer.CustomerBillViewResponse;
import com.voltix.customer.exception.BadRequestException;
import com.voltix.customer.exception.ResourceNotFoundException;
import com.voltix.customer.feign.AdminServiceClient;

@Service
public class CustomerBillService {

    private static final Logger logger = LoggerFactory.getLogger(CustomerBillService.class);
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ISO_LOCAL_DATE;

    private final AdminServiceClient adminServiceClient;

    public CustomerBillService(AdminServiceClient adminServiceClient) {
        this.adminServiceClient = adminServiceClient;
    }

    public CustomerBillListResponse getViewPayBills() {
        logger.debug("Fetching view/pay bills for logged-in customer");
        
        Long customerId = getLoggedInCustomerId();
        
        List<Map<String, Object>> bills;
        try {
            bills = adminServiceClient.getBillsByCustomerId(customerId);
            logger.debug("Successfully fetched {} bills for customer ID: {}", bills.size(), customerId);
        } catch (Exception e) {
            logger.error("Failed to fetch bills for customer ID: {}", customerId, e);
            bills = List.of();
        }

        List<CustomerBillViewResponse> billResponses = bills.stream()
                .map(this::mapToBillView)
                .filter(bill -> bill != null)
                .collect(Collectors.toList());

        BigDecimal totalPayable = billResponses.stream()
                .filter(b -> !"PAID".equals(b.getPaymentStatus()))
                .map(b -> b.getPayableAmount() != null ? b.getPayableAmount() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        String message = billResponses.isEmpty() ? "No bills found." : "Bills fetched successfully.";
        return new CustomerBillListResponse(billResponses, totalPayable, message);
    }

    public CustomerBillListResponse getUnpaidBillsOnly() {
        logger.debug("Fetching unpaid bills for logged-in customer");
        
        Long customerId = getLoggedInCustomerId();

        List<Map<String, Object>> bills;
        try {
            bills = adminServiceClient.getUnpaidBillsByCustomerId(customerId);
            logger.debug("Successfully fetched {} unpaid bills for customer ID: {}", bills.size(), customerId);
        } catch (Exception e) {
            logger.error("Failed to fetch unpaid bills for customer ID: {}", customerId, e);
            bills = List.of();
        }

        List<CustomerBillViewResponse> billResponses = bills.stream()
                .map(this::mapToBillView)
                .filter(bill -> bill != null)
                .collect(Collectors.toList());

        BigDecimal totalPayable = billResponses.stream()
                .map(b -> b.getPayableAmount() != null ? b.getPayableAmount() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        String message = billResponses.isEmpty() ? "No unpaid bills found." : "Unpaid bills fetched successfully.";
        return new CustomerBillListResponse(billResponses, totalPayable, message);
    }

    public CustomerBillHistoryResponse getBillHistory(String startDate, String endDate,
                                                       String paymentStatus, String sortBy, String sortDirection) {
        logger.debug("Fetching bill history with filters - startDate: {}, endDate: {}, paymentStatus: {}, sortBy: {}, sortDirection: {}", 
                    startDate, endDate, paymentStatus, sortBy, sortDirection);
        
        // Validate date formats if provided
        LocalDate start = null;
        LocalDate end = null;
        
        if (startDate != null && !startDate.trim().isEmpty()) {
            try {
                start = LocalDate.parse(startDate, DATE_FORMATTER);
            } catch (DateTimeParseException e) {
                throw new BadRequestException("Invalid startDate format. Expected format: yyyy-MM-dd");
            }
        }
        
        if (endDate != null && !endDate.trim().isEmpty()) {
            try {
                end = LocalDate.parse(endDate, DATE_FORMATTER);
            } catch (DateTimeParseException e) {
                throw new BadRequestException("Invalid endDate format. Expected format: yyyy-MM-dd");
            }
        }
        
        if (start != null && end != null && start.isAfter(end)) {
            throw new BadRequestException("startDate cannot be after endDate");
        }

        final LocalDate startFilter = start;
        final LocalDate endFilter = end;
        
        Long customerId = getLoggedInCustomerId();

        List<Map<String, Object>> bills;
        try {
            bills = adminServiceClient.getBillsByCustomerId(customerId);
            logger.debug("Successfully fetched {} bills for customer ID: {}", bills.size(), customerId);
        } catch (Exception e) {
            logger.error("Failed to fetch bill history for customer ID: {}", customerId, e);
            throw new ResourceNotFoundException("Unable to fetch bill history. Please try again later.");
        }

        // Apply filters
        Stream<Map<String, Object>> filteredStream = bills.stream();
        
        // Apply date range filter
        if (startFilter != null || endFilter != null) {
            filteredStream = filteredStream.filter(bill -> {
                LocalDate billDate = toLocalDate(bill.get("billDate"));
                if (billDate == null) return false;
                
                if (startFilter != null && billDate.isBefore(startFilter)) return false;
                if (endFilter != null && billDate.isAfter(endFilter)) return false;
                return true;
            });
        }
        
        // Apply payment status filter
        if (paymentStatus != null && !paymentStatus.trim().isEmpty()) {
            filteredStream = filteredStream.filter(bill -> {
                String status = (String) bill.get("paymentStatus");
                return paymentStatus.equalsIgnoreCase(status);
            });
        }
        
        // Apply sorting
        if (sortBy != null && !sortBy.trim().isEmpty()) {
            Comparator<Map<String, Object>> comparator = getComparator(sortBy, sortDirection);
            if (comparator != null) {
                filteredStream = filteredStream.sorted(comparator);
            }
        }
        
        List<CustomerBillHistoryItemResponse> historyItems = filteredStream
                .map(this::mapToHistoryItem)
                .filter(item -> item != null)
                .collect(Collectors.toList());

        String message = historyItems.isEmpty() ? "No bill history found." : "Bill history fetched successfully.";
        return new CustomerBillHistoryResponse(historyItems, message);
    }

    public byte[] downloadBillPdf(Long billId) {
        logger.debug("Downloading PDF for bill ID: {}", billId);
        
        if (billId == null) {
            throw new BadRequestException("Bill ID is required.");
        }
        
        if (billId <= 0) {
            throw new BadRequestException("Invalid Bill ID. Bill ID must be positive.");
        }

        try {
            byte[] pdfData = adminServiceClient.getBillPdf(billId);
            if (pdfData == null || pdfData.length == 0) {
                throw new ResourceNotFoundException("Bill PDF not found or empty.");
            }
            logger.debug("Successfully downloaded PDF for bill ID: {}, size: {} bytes", billId, pdfData.length);
            return pdfData;
        } catch (ResourceNotFoundException e) {
            throw e;
        } catch (Exception e) {
            logger.error("Failed to download PDF for bill ID: {}", billId, e);
            throw new ResourceNotFoundException("Bill PDF not found for ID: " + billId);
        }
    }

    private CustomerBillViewResponse mapToBillView(Map<String, Object> bill) {
        if (bill == null) {
            logger.warn("Null bill data encountered while mapping to view");
            return null;
        }
        
        try {
            BigDecimal dueAmount = toBigDecimal(bill.get("dueAmount"));
            return new CustomerBillViewResponse(
                    toLong(bill.get("billId")),
                    getStringValue(bill, "consumerNumber"),
                    getStringValue(bill, "paymentStatus"),
                    getStringValue(bill, "connectionType"),
                    getStringValue(bill, "connectionStatus"),
                    getStringValue(bill, "mobileNumber"),
                    getStringValue(bill, "billingPeriod"),
                    toLocalDate(bill.get("billDate")),
                    toLocalDate(bill.get("dueDate")),
                    toLocalDate(bill.get("disconnectionDate")),
                    dueAmount,
                    dueAmount  // payableAmount = dueAmount
            );
        } catch (Exception e) {
            logger.error("Error mapping bill to view response: {}", bill, e);
            return null;
        }
    }

    private CustomerBillHistoryItemResponse mapToHistoryItem(Map<String, Object> bill) {
        if (bill == null) {
            logger.warn("Null bill data encountered while mapping to history item");
            return null;
        }
        
        try {
            return new CustomerBillHistoryItemResponse(
                    toLong(bill.get("billId")),
                    getStringValue(bill, "consumerNumber"),
                    getStringValue(bill, "billingPeriod"),
                    toLocalDate(bill.get("billDate")),
                    toLocalDate(bill.get("dueDate")),
                    toBigDecimal(bill.get("billAmount")),
                    toBigDecimal(bill.get("dueAmount")),
                    getStringValue(bill, "paymentStatus"),
                    toLocalDate(bill.get("paymentDate")),
                    getStringValue(bill, "modeOfPayment")
            );
        } catch (Exception e) {
            logger.error("Error mapping bill to history response: {}", bill, e);
            return null;
        }
    }

    private Long getLoggedInCustomerId() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        logger.debug("Fetching customer ID for username: {}", username);
        
        if (username == null || username.isEmpty()) {
            throw new ResourceNotFoundException("No authenticated user found.");
        }
        
        Map<String, Object> customer;
        try {
            customer = adminServiceClient.getCustomerByUsername(username);
            logger.debug("Successfully fetched customer data for username: {}", username);
        } catch (Exception e) {
            logger.error("Failed to fetch customer by username: {}", username, e);
            throw new ResourceNotFoundException("Customer profile not found for username: " + username);
        }
        
        if (customer == null || customer.isEmpty()) {
            throw new ResourceNotFoundException("Customer profile not found for username: " + username);
        }
        
        Long customerId = toLong(customer.get("customerId"));
        if (customerId == null) {
            throw new ResourceNotFoundException("Customer ID not found in profile for username: " + username);
        }
        
        logger.debug("Successfully retrieved customer ID: {} for username: {}", customerId, username);
        return customerId;
    }

    private Comparator<Map<String, Object>> getComparator(String sortBy, String sortDirection) {
        if (sortBy == null || sortBy.trim().isEmpty()) {
            return null;
        }
        
        Comparator<Map<String, Object>> comparator = (a, b) -> {
            Object valueA = a.get(sortBy);
            Object valueB = b.get(sortBy);
            
            if (valueA == null && valueB == null) return 0;
            if (valueA == null) return 1;
            if (valueB == null) return -1;
            
            // Handle different data types
            if (valueA instanceof Comparable && valueB instanceof Comparable) {
                try {
                    @SuppressWarnings("unchecked")
                    Comparable<Object> comparableA = (Comparable<Object>) valueA;
                    return comparableA.compareTo(valueB);
                } catch (ClassCastException e) {
                    // Fall back to string comparison
                    return valueA.toString().compareTo(valueB.toString());
                }
            }
            
            return valueA.toString().compareTo(valueB.toString());
        };
        
        if ("desc".equalsIgnoreCase(sortDirection)) {
            comparator = comparator.reversed();
        }
        
        return comparator;
    }

    private String getStringValue(Map<String, Object> map, String key) {
        Object value = map.get(key);
        return value != null ? value.toString() : "";
    }

    private Long toLong(Object value) {
        if (value == null) return null;
        if (value instanceof Number) return ((Number) value).longValue();
        try {
            return Long.parseLong(value.toString());
        } catch (NumberFormatException e) {
            logger.warn("Failed to parse Long from value: {}", value, e);
            return null;
        }
    }

    private BigDecimal toBigDecimal(Object value) {
        if (value == null) return BigDecimal.ZERO;
        if (value instanceof BigDecimal) return (BigDecimal) value;
        if (value instanceof Number) {
            return new BigDecimal(value.toString());
        }
        try {
            return new BigDecimal(value.toString());
        } catch (NumberFormatException e) {
            logger.warn("Failed to parse BigDecimal from value: {}", value, e);
            return BigDecimal.ZERO;
        }
    }

    private LocalDate toLocalDate(Object value) {
        if (value == null) return null;
        if (value instanceof LocalDate) return (LocalDate) value;
        try {
            return LocalDate.parse(value.toString(), DATE_FORMATTER);
        } catch (DateTimeParseException e) {
            logger.warn("Failed to parse LocalDate from value: {}", value, e);
            return null;
        }
    }
}