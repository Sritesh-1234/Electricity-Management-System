package com.voltix.sme.service;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.voltix.sme.dto.sme.SmeAssignedAreaResponse;
import com.voltix.sme.dto.sme.SmeDashboardResponse;
import com.voltix.sme.dto.sme.SmePriorityWorkItemResponse;
import com.voltix.sme.feign.AdminServiceClient;

import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;

@Service
public class SmeDashboardService {

    private final AdminServiceClient adminServiceClient;

    public SmeDashboardService(AdminServiceClient adminServiceClient) {
        this.adminServiceClient = adminServiceClient;
    }

    public SmeDashboardResponse getDashboard() {

        String smeName = SecurityContextHolder.getContext().getAuthentication().getName();

        List<Map<String, Object>> complaints = adminServiceClient.getComplaints(null, null, null, null);

        long assignedComplaints = complaints.size();

        long pendingComplaints = complaints.stream()
                .filter(complaint -> "PENDING".equalsIgnoreCase(stringValue(complaint.get("status"))))
                .count();

        long inProgressComplaints = complaints.stream()
                .filter(complaint -> "IN_PROGRESS".equalsIgnoreCase(stringValue(complaint.get("status"))))
                .count();

        long resolvedComplaints = complaints.stream()
                .filter(complaint -> "RESOLVED".equalsIgnoreCase(stringValue(complaint.get("status"))))
                .count();

        List<SmeAssignedAreaResponse> assignedAreaSummary = buildAssignedAreaSummary(complaints);

        long assignedAreas = assignedAreaSummary.size();

        List<SmePriorityWorkItemResponse> priorityWorkQueue = complaints.stream()
                .filter(this::isOpenWork)
                .sorted(priorityComparator())
                .limit(5)
                .map(this::mapToPriorityWorkItem)
                .collect(Collectors.toList());

        return new SmeDashboardResponse(
                smeName,
                assignedComplaints,
                pendingComplaints,
                inProgressComplaints,
                resolvedComplaints,
                assignedAreas,
                priorityWorkQueue,
                assignedAreaSummary,
                "SME dashboard fetched successfully."
        );
    }

    private boolean isOpenWork(Map<String, Object> complaint) {
        if (complaint == null) {
            return false;
        }
        String status = stringValue(complaint.get("status"));
        return "PENDING".equalsIgnoreCase(status) || "IN_PROGRESS".equalsIgnoreCase(status);
    }

    private Comparator<Map<String, Object>> priorityComparator() {
        return Comparator
                .comparingInt(this::priorityRank)
                .thenComparing(c -> parseDateTime(c.get("dateSubmitted")), Comparator.nullsLast(Comparator.naturalOrder()));
    }

    private int priorityRank(Map<String, Object> complaint) {
        if (complaint == null) {
            return 2;
        }

        String priority = stringValue(complaint.get("priority"));
        if ("HIGH".equalsIgnoreCase(priority)) {
            return 1;
        }
        if ("MEDIUM".equalsIgnoreCase(priority)) {
            return 2;
        }
        if ("LOW".equalsIgnoreCase(priority)) {
            return 3;
        }
        return 4;
    }

    private SmePriorityWorkItemResponse mapToPriorityWorkItem(Map<String, Object> complaint) {
        return new SmePriorityWorkItemResponse(
                stringValue(complaint.get("complaintId")),
                toLong(complaint.get("customerId")),
                stringValue(complaint.get("customerName")),
                stringValue(complaint.get("consumerNumber")),
                stringValue(complaint.get("complaintType")),
                stringValue(complaint.get("category")),
                defaultIfBlank(stringValue(complaint.get("priority")), "MEDIUM"),
                stringValue(complaint.get("status")),
                parseDateTime(complaint.get("dateSubmitted")),
                parseDateTime(complaint.get("lastUpdatedDate"))
        );
    }

    private List<SmeAssignedAreaResponse> buildAssignedAreaSummary(List<Map<String, Object>> complaints) {
        Map<String, Long> areaCountMap = complaints.stream()
                .map(complaint -> stringValue(complaint.get("electricalSection")))
                .filter(area -> area != null && !area.trim().isEmpty())
                .collect(Collectors.groupingBy(
                        area -> area,
                        Collectors.counting()
                ));

        return areaCountMap.entrySet()
                .stream()
                .map(entry -> new SmeAssignedAreaResponse(
                        entry.getKey(),
                        entry.getValue()
                ))
                .collect(Collectors.toList());
    }

    private String stringValue(Object value) {
        return value == null ? null : value.toString();
    }

    private String defaultIfBlank(String value, String fallback) {
        return (value == null || value.isBlank()) ? fallback : value;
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
}