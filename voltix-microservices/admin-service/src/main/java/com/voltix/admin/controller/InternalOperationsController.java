package com.voltix.admin.controller;

import com.voltix.admin.entity.Bill;
import com.voltix.admin.entity.Complaint;
import com.voltix.admin.entity.ComplaintPriority;
import com.voltix.admin.entity.ComplaintStatus;
import com.voltix.admin.entity.Consumer;
import com.voltix.admin.entity.Customer;
import com.voltix.admin.entity.PaymentStatus;
import com.voltix.admin.entity.PreferredContactMethod;
import com.voltix.admin.repository.BillRepository;
import com.voltix.admin.repository.ComplaintRepository;
import com.voltix.admin.repository.ConsumerRepository;
import com.voltix.admin.repository.CustomerRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/internal")
public class InternalOperationsController {

    private final ComplaintRepository complaintRepository;
    private final CustomerRepository customerRepository;
    private final ConsumerRepository consumerRepository;
    private final BillRepository billRepository;

    public InternalOperationsController(ComplaintRepository complaintRepository,
                                        CustomerRepository customerRepository,
                                        ConsumerRepository consumerRepository,
                                        BillRepository billRepository) {
        this.complaintRepository = complaintRepository;
        this.customerRepository = customerRepository;
        this.consumerRepository = consumerRepository;
        this.billRepository = billRepository;
    }

    @PostMapping("/complaints")
    public ResponseEntity<Map<String, Object>> registerComplaint(@RequestBody Map<String, Object> request) {
        Long customerId = toLong(request.get("customerId"));
        String consumerNumber = toStringValue(request.get("consumerNumber"));
        String complaintType = toStringValue(request.get("complaintType"));

        if (customerId == null || consumerNumber == null || complaintType == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid complaint request."));
        }

        Customer customer = customerRepository.findById(customerId).orElse(null);
        Consumer consumer = consumerRepository.findById(consumerNumber).orElse(null);

        if (customer == null || consumer == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Customer or consumer not found."));
        }

        Complaint complaint = new Complaint();
        complaint.setComplaintId("CMP-" + System.currentTimeMillis());
        complaint.setCustomer(customer);
        complaint.setConsumer(consumer);
        complaint.setComplaintType(complaintType.trim());
        complaint.setCategory(normalizeValue(request.get("category")));
        complaint.setDescription(normalizeValue(request.get("description")));
        complaint.setPreferredContactMethod(PreferredContactMethod.EMAIL);
        complaint.setContactEmail(customer.getEmail());
        complaint.setContactMobile(customer.getMobileNumber());
        complaint.setStatus(ComplaintStatus.PENDING);
        complaint.setPriority(ComplaintPriority.MEDIUM);
        complaint.setSubmissionDate(LocalDateTime.now());
        complaint.setLastUpdatedDate(LocalDateTime.now());
        complaint.setEstimatedResolutionTime("48 Hours");

        Complaint saved = complaintRepository.save(complaint);

        return ResponseEntity.ok(Map.of(
                "complaintId", saved.getComplaintId(),
                "status", saved.getStatus().name(),
                "message", "Complaint registered successfully."
        ));
    }

    @GetMapping("/complaints/by-customer/{customerId}")
    public ResponseEntity<List<Map<String, Object>>> getComplaintsByCustomer(@PathVariable Long customerId) {
        Customer customer = customerRepository.findById(customerId).orElse(null);
        if (customer == null) {
            return ResponseEntity.ok(List.of());
        }
        List<Map<String, Object>> result = complaintRepository.findByCustomerOrderBySubmissionDateDesc(customer)
                .stream()
                .map(this::toComplaintMap)
                .collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }

    @GetMapping("/complaints/{complaintId}")
    public ResponseEntity<Map<String, Object>> getComplaintById(@PathVariable String complaintId) {
        Complaint complaint = complaintRepository.findById(complaintId).orElse(null);
        if (complaint == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(toComplaintMap(complaint));
    }

    @GetMapping("/complaints/categories")
    public ResponseEntity<Map<String, Object>> getComplaintCategories(@RequestParam String complaintType) {
        String key = complaintType == null ? "" : complaintType.trim().toUpperCase();
        List<String> categories;
        switch (key) {
            case "BILLING":
            case "BILLING_ISSUE":
                categories = List.of("Wrong Bill Amount", "Double Billing", "Bill Not Received");
                break;
            case "TECHNICAL":
            case "POWER_OUTAGE":
                categories = List.of("Power Outage", "Voltage Fluctuation", "Faulty Meter");
                break;
            case "SERVICE":
            case "METER_READING_ISSUE":
                categories = List.of("New Connection", "Disconnection", "Reconnection");
                break;
            default:
                categories = List.of("General");
        }
        return ResponseEntity.ok(Map.of("categories", categories));
    }

    @GetMapping("/complaints")
    public ResponseEntity<List<Map<String, Object>>> getComplaints(
            @RequestParam(required = false) String complaintId,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String consumerNumber,
            @RequestParam(required = false) Long customerId) {

        List<Map<String, Object>> complaints = complaintRepository.findAll().stream()
                .filter(Objects::nonNull)
                .filter(c -> complaintId == null || complaintId.isBlank() || complaintId.equals(c.getComplaintId()))
                .filter(c -> status == null || status.isBlank() || c.getStatus().name().equalsIgnoreCase(status))
                .filter(c -> consumerNumber == null || consumerNumber.isBlank() ||
                        consumerNumber.equals(c.getConsumer().getConsumerNumber()))
                .filter(c -> customerId == null || Objects.equals(c.getCustomer().getCustomerId(), customerId))
                .sorted((a, b) -> b.getLastUpdatedDate().compareTo(a.getLastUpdatedDate()))
                .map(this::toComplaintMap)
                .collect(Collectors.toList());

        return ResponseEntity.ok(complaints);
    }

    @PatchMapping("/complaints/{complaintId}/status")
    public ResponseEntity<Map<String, Object>> updateComplaintStatus(@PathVariable String complaintId,
                                                                     @RequestBody Map<String, Object> request) {
        Complaint complaint = complaintRepository.findById(complaintId).orElse(null);
        if (complaint == null) {
            return ResponseEntity.notFound().build();
        }

        String statusValue = toStringValue(request.get("status"));
        if (statusValue == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Status is required."));
        }

        try {
            complaint.setStatus(ComplaintStatus.valueOf(statusValue.trim().toUpperCase()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid complaint status."));
        }

        complaint.setNotes(normalizeNullableValue(request.get("notes")));
        complaint.setLastUpdatedDate(LocalDateTime.now());
        Complaint updated = complaintRepository.save(complaint);

        Map<String, Object> response = new HashMap<>(toComplaintMap(updated));
        response.put("message", "Complaint status updated successfully.");
        return ResponseEntity.ok(response);
    }

    @GetMapping("/bills/by-customer/{customerId}")
    public ResponseEntity<List<Map<String, Object>>> getBillsByCustomer(@PathVariable Long customerId) {
        Customer customer = customerRepository.findById(customerId).orElse(null);
        if (customer == null) {
            return ResponseEntity.ok(List.of());
        }
        List<Consumer> consumers = consumerRepository.findByCustomer(customer);
        if (consumers.isEmpty()) {
            return ResponseEntity.ok(List.of());
        }
        List<Map<String, Object>> bills = billRepository.findByConsumerIn(consumers).stream()
                .map(this::toBillMap)
                .collect(Collectors.toList());
        return ResponseEntity.ok(bills);
    }

    @GetMapping("/bills/unpaid/by-customer/{customerId}")
    public ResponseEntity<List<Map<String, Object>>> getUnpaidBillsByCustomer(@PathVariable Long customerId) {
        Customer customer = customerRepository.findById(customerId).orElse(null);
        if (customer == null) {
            return ResponseEntity.ok(List.of());
        }
        List<Consumer> consumers = consumerRepository.findByCustomer(customer);
        if (consumers.isEmpty()) {
            return ResponseEntity.ok(List.of());
        }
        List<Map<String, Object>> bills = billRepository
                .findByConsumerInAndPaymentStatus(consumers, PaymentStatus.UNPAID)
                .stream()
                .map(this::toBillMap)
                .collect(Collectors.toList());
        return ResponseEntity.ok(bills);
    }

    @GetMapping("/bills/{billId}")
    public ResponseEntity<Map<String, Object>> getBillById(@PathVariable Long billId) {
        Bill bill = billRepository.findById(billId).orElse(null);
        if (bill == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(toBillMap(bill));
    }

    @GetMapping("/bills/{billId}/pdf")
    public ResponseEntity<byte[]> getBillPdf(@PathVariable Long billId) {
        Bill bill = billRepository.findById(billId).orElse(null);
        if (bill == null) {
            return ResponseEntity.notFound().build();
        }

        String fallbackText = "Bill #" + bill.getBillId() + " for consumer " + bill.getConsumer().getConsumerNumber();
        return ResponseEntity.ok(fallbackText.getBytes(StandardCharsets.UTF_8));
    }

    private Map<String, Object> toComplaintMap(Complaint complaint) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("complaintId", complaint.getComplaintId());
        map.put("customerId", complaint.getCustomer().getCustomerId());
        map.put("customerName", complaint.getCustomer().getFullName());
        map.put("electricalSection", complaint.getCustomer().getElectricalSection());
        map.put("consumerNumber", complaint.getConsumer().getConsumerNumber());
        map.put("complaintType", complaint.getComplaintType());
        map.put("category", complaint.getCategory());
        map.put("description", complaint.getDescription());
        map.put("status", complaint.getStatus().name());
        map.put("priority", complaint.getPriority() == null ? "MEDIUM" : complaint.getPriority().name());
        map.put("createdAt", complaint.getSubmissionDate() == null ? null : complaint.getSubmissionDate().toString());
        map.put("dateSubmitted", complaint.getSubmissionDate());
        map.put("lastUpdatedDate", complaint.getLastUpdatedDate());
        map.put("resolvedAt", complaint.getStatus() == ComplaintStatus.RESOLVED ? complaint.getLastUpdatedDate() : null);
        map.put("notes", complaint.getNotes());
        map.put("remarks", complaint.getNotes());
        return map;
    }

    private Map<String, Object> toBillMap(Bill bill) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("billId", bill.getBillId());
        map.put("consumerNumber", bill.getConsumer().getConsumerNumber());
        map.put("connectionType", bill.getConsumer().getConnectionType().name());
        map.put("connectionStatus", bill.getConsumer().getConnectionStatus().name());
        map.put("mobileNumber", bill.getConsumer().getContactMobile());
        map.put("billingPeriod", bill.getBillingPeriod());
        map.put("billDate", bill.getBillDate());
        map.put("dueDate", bill.getDueDate());
        map.put("disconnectionDate", bill.getDisconnectionDate());
        map.put("billAmount", bill.getBillAmount());
        map.put("dueAmount", bill.getDueAmount());
        map.put("paymentStatus", bill.getPaymentStatus().name());
        map.put("paymentDate", bill.getPaymentDate());
        map.put("modeOfPayment", bill.getModeOfPayment());
        return map;
    }

    private Long toLong(Object value) {
        if (value == null) {
            return null;
        }
        if (value instanceof Number) {
            return ((Number) value).longValue();
        }
        try {
            return Long.parseLong(value.toString());
        } catch (Exception e) {
            return null;
        }
    }

    private String toStringValue(Object value) {
        if (value == null) {
            return null;
        }
        String text = value.toString().trim();
        return text.isEmpty() ? null : text;
    }

    private String normalizeValue(Object value) {
        String normalized = toStringValue(value);
        return normalized == null ? "" : normalized;
    }

    private String normalizeNullableValue(Object value) {
        String normalized = toStringValue(value);
        return normalized == null ? null : normalized;
    }
}
