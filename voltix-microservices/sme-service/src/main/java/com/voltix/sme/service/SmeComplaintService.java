package com.voltix.sme.service;

import com.voltix.sme.dto.sme.SmeComplaintSearchItemResponse;
import com.voltix.sme.dto.sme.SmeComplaintSearchResponse;
import com.voltix.sme.dto.sme.SmeUpdateComplaintStatusRequest;
import com.voltix.sme.dto.sme.SmeUpdateComplaintStatusResponse;
import com.voltix.sme.exception.BadRequestException;
import com.voltix.sme.exception.ResourceNotFoundException;
import com.voltix.sme.feign.AdminServiceClient;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class SmeComplaintService {

    private final AdminServiceClient adminServiceClient;

    public SmeComplaintService(AdminServiceClient adminServiceClient) {
        this.adminServiceClient = adminServiceClient;
    }

    public SmeComplaintSearchResponse searchComplaints(String keyword,
                                                       Long customerId,
                                                       String consumerNumber,
                                                       String complaintId,
                                                       String complaintType,
                                                       String status,
                                                       String priority,
                                                       String startDate,
                                                       String endDate,
                                                       int page,
                                                       int size) {
        if (page < 0) {
            throw new BadRequestException("Page number cannot be negative.");
        }
        if (size <= 0) {
            throw new BadRequestException("Page size must be greater than zero.");
        }

        List<Map<String, Object>> complaintData = adminServiceClient.getComplaints(
                complaintId,
                status,
                consumerNumber,
                customerId
        );

        List<SmeComplaintSearchItemResponse> filtered = complaintData.stream()
                .filter(item -> matchesKeyword(item, keyword))
                .filter(item -> matchesComplaintType(item, complaintType))
                .filter(item -> matchesPriority(item, priority))
                .filter(item -> matchesDateRange(item, startDate, endDate))
                .map(this::mapToSmeComplaintSearchItem)
                .sorted(Comparator.comparing(
                        SmeComplaintSearchItemResponse::getLastUpdatedDate,
                        Comparator.nullsLast(Comparator.reverseOrder())
                ))
                .collect(Collectors.toList());

        int fromIndex = page * size;
        int toIndex = Math.min(fromIndex + size, filtered.size());
        List<SmeComplaintSearchItemResponse> complaints = fromIndex >= filtered.size()
                ? List.of()
                : filtered.subList(fromIndex, toIndex);

        long totalElements = filtered.size();
        int totalPages = totalElements == 0 ? 0 : (int) Math.ceil((double) totalElements / size);
        boolean last = totalElements == 0 || page >= totalPages - 1;

        ComplaintCounts counts = calculateCounts(complaintData);

        String message = complaints.isEmpty()
                ? "No complaints found for the selected criteria."
                : "Complaint list fetched successfully.";

        return new SmeComplaintSearchResponse(
                counts.totalAssigned,
                counts.inProgress,
                counts.resolved,
                counts.pending,
                counts.highPriority,
                complaints,
                page,
                size,
                totalElements,
                totalPages,
                last,
                message
        );
    }

    public SmeUpdateComplaintStatusResponse updateComplaintStatus(String complaintId,
                                                                  SmeUpdateComplaintStatusRequest request) {
        if (complaintId == null || complaintId.trim().isEmpty()) {
            throw new BadRequestException("Complaint ID is required.");
        }
        if (request == null || request.getStatus() == null || request.getStatus().trim().isEmpty()) {
            throw new BadRequestException("Complaint status is required.");
        }

        String normalizedStatus = request.getStatus().trim().toUpperCase();
        if (!List.of("IN_PROGRESS", "RESOLVED", "CLOSED").contains(normalizedStatus)) {
            throw new BadRequestException("SME can update status only to IN_PROGRESS, RESOLVED, or CLOSED.");
        }

        Map<String, Object> updated;
        try {
            updated = adminServiceClient.updateComplaintStatus(
                    complaintId.trim(),
                    Map.of("status", normalizedStatus, "notes", request.getNotes() == null ? "" : request.getNotes())
            );
        } catch (Exception ex) {
            throw new ResourceNotFoundException("Complaint not found.");
        }

        return new SmeUpdateComplaintStatusResponse(
                stringValue(updated.get("complaintId")),
                toLong(updated.get("customerId")),
                stringValue(updated.get("consumerNumber")),
                stringValue(updated.get("complaintType")),
                stringValue(updated.get("category")),
                stringValue(updated.get("status")),
                stringValue(updated.get("notes")),
                parseDateTime(updated.get("lastUpdatedDate")),
                "Complaint status updated successfully."
        );
    }

    public String exportComplaintsCsv(String keyword,
                                      Long customerId,
                                      String consumerNumber,
                                      String complaintId,
                                      String complaintType,
                                      String status,
                                      String priority,
                                      String startDate,
                                      String endDate) {
        SmeComplaintSearchResponse response = searchComplaints(
                keyword, customerId, consumerNumber, complaintId, complaintType, status, priority, startDate, endDate, 0, 10000
        );

        StringBuilder csv = new StringBuilder();
        csv.append("Complaint ID,Customer ID,Customer Name,Consumer Number,Complaint Type,Category,")
                .append("Date Submitted,Status,Priority,Last Updated Date,Notes\n");

        for (SmeComplaintSearchItemResponse complaint : response.getComplaints()) {
            csv.append(safeCsv(complaint.getComplaintId())).append(",")
                    .append(safeCsv(complaint.getCustomerId())).append(",")
                    .append(safeCsv(complaint.getCustomerName())).append(",")
                    .append(safeCsv(complaint.getConsumerNumber())).append(",")
                    .append(safeCsv(complaint.getComplaintType())).append(",")
                    .append(safeCsv(complaint.getCategory())).append(",")
                    .append(safeCsv(complaint.getDateSubmitted())).append(",")
                    .append(safeCsv(complaint.getStatus())).append(",")
                    .append(safeCsv(complaint.getPriority())).append(",")
                    .append(safeCsv(complaint.getLastUpdatedDate())).append(",")
                    .append(safeCsv(complaint.getNotes())).append("\n");
        }
        return csv.toString();
    }

    private SmeComplaintSearchItemResponse mapToSmeComplaintSearchItem(Map<String, Object> complaint) {
        return new SmeComplaintSearchItemResponse(
                stringValue(complaint.get("complaintId")),
                toLong(complaint.get("customerId")),
                stringValue(complaint.get("customerName")),
                stringValue(complaint.get("consumerNumber")),
                stringValue(complaint.get("complaintType")),
                stringValue(complaint.get("category")),
                stringValue(complaint.get("description")),
                parseDateTime(complaint.get("dateSubmitted")),
                stringValue(complaint.get("status")),
                defaultIfBlank(stringValue(complaint.get("priority")), "MEDIUM"),
                parseDateTime(complaint.get("lastUpdatedDate")),
                stringValue(complaint.get("notes"))
        );
    }

    private ComplaintCounts calculateCounts(List<Map<String, Object>> complaints) {
        long totalAssigned = complaints.size();
        long inProgress = complaints.stream().filter(c -> "IN_PROGRESS".equalsIgnoreCase(stringValue(c.get("status")))).count();
        long resolved = complaints.stream().filter(c -> "RESOLVED".equalsIgnoreCase(stringValue(c.get("status")))).count();
        long pending = complaints.stream().filter(c -> "PENDING".equalsIgnoreCase(stringValue(c.get("status")))).count();
        long highPriority = complaints.stream().filter(c -> "HIGH".equalsIgnoreCase(stringValue(c.get("priority")))).count();
        return new ComplaintCounts(totalAssigned, inProgress, resolved, pending, highPriority);
    }

    private boolean matchesKeyword(Map<String, Object> item, String keyword) {
        if (keyword == null || keyword.trim().isEmpty()) {
            return true;
        }
        String value = keyword.trim().toLowerCase();
        return contains(item.get("complaintId"), value)
                || contains(item.get("customerId"), value)
                || contains(item.get("consumerNumber"), value)
                || contains(item.get("customerName"), value);
    }

    private boolean matchesComplaintType(Map<String, Object> item, String complaintType) {
        return complaintType == null || complaintType.trim().isEmpty()
                || complaintType.trim().equalsIgnoreCase(stringValue(item.get("complaintType")));
    }

    private boolean matchesPriority(Map<String, Object> item, String priority) {
        return priority == null || priority.trim().isEmpty() || "ALL".equalsIgnoreCase(priority)
                || priority.trim().equalsIgnoreCase(stringValue(item.get("priority")));
    }

    private boolean matchesDateRange(Map<String, Object> item, String startDate, String endDate) {
        LocalDateTime submitted = parseDateTime(item.get("dateSubmitted"));
        if (submitted == null) {
            return startDate == null && endDate == null;
        }
        if (startDate != null && !startDate.isBlank()) {
            if (submitted.toLocalDate().isBefore(parseDate(startDate))) {
                return false;
            }
        }
        if (endDate != null && !endDate.isBlank()) {
            if (submitted.toLocalDate().isAfter(parseDate(endDate))) {
                return false;
            }
        }
        return true;
    }

    private boolean contains(Object value, String searchLower) {
        return value != null && value.toString().toLowerCase().contains(searchLower);
    }

    private LocalDate parseDate(String date) {
        try {
            return LocalDate.parse(date.trim());
        } catch (Exception e) {
            throw new BadRequestException("Invalid date format. Use yyyy-MM-dd.");
        }
    }

    private LocalDateTime parseDateTime(Object value) {
        if (value == null) {
            return null;
        }
        try {
            return LocalDateTime.parse(value.toString());
        } catch (DateTimeParseException ex) {
            return null;
        }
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
        } catch (Exception ex) {
            return null;
        }
    }

    private String stringValue(Object value) {
        return value == null ? null : value.toString();
    }

    private String defaultIfBlank(String value, String fallback) {
        return (value == null || value.isBlank()) ? fallback : value;
    }

    private String safeCsv(Object value) {
        if (value == null) {
            return "";
        }
        String text = value.toString();
        if (text.contains(",") || text.contains("\"") || text.contains("\n")) {
            text = text.replace("\"", "\"\"");
            return "\"" + text + "\"";
        }
        return text;
    }

    private static class ComplaintCounts {
        private final long totalAssigned;
        private final long inProgress;
        private final long resolved;
        private final long pending;
        private final long highPriority;

        private ComplaintCounts(long totalAssigned, long inProgress, long resolved, long pending, long highPriority) {
            this.totalAssigned = totalAssigned;
            this.inProgress = inProgress;
            this.resolved = resolved;
            this.pending = pending;
            this.highPriority = highPriority;
        }
    }
}
