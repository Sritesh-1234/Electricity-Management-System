

package com.voltix.sme.dto.sme;

import java.util.List;

public class SmeDashboardResponse {

    private String smeName;
    private long assignedComplaints;
    private long pendingComplaints;
    private long inProgressComplaints;
    private long resolvedComplaints;
    private long assignedAreas;
    private List<SmePriorityWorkItemResponse> priorityWorkQueue;
    private List<SmeAssignedAreaResponse> assignedAreaSummary;
    private String message;

    public SmeDashboardResponse() {
    }

    public SmeDashboardResponse(String smeName,
                                long assignedComplaints,
                                long pendingComplaints,
                                long inProgressComplaints,
                                long resolvedComplaints,
                                long assignedAreas,
                                List<SmePriorityWorkItemResponse> priorityWorkQueue,
                                List<SmeAssignedAreaResponse> assignedAreaSummary,
                                String message) {
        this.smeName = smeName;
        this.assignedComplaints = assignedComplaints;
        this.pendingComplaints = pendingComplaints;
        this.inProgressComplaints = inProgressComplaints;
        this.resolvedComplaints = resolvedComplaints;
        this.assignedAreas = assignedAreas;
        this.priorityWorkQueue = priorityWorkQueue;
        this.assignedAreaSummary = assignedAreaSummary;
        this.message = message;
    }

    public String getSmeName() {
        return smeName;
    }

    public long getAssignedComplaints() {
        return assignedComplaints;
    }

    public long getPendingComplaints() {
        return pendingComplaints;
    }

    public long getInProgressComplaints() {
        return inProgressComplaints;
    }

    public long getResolvedComplaints() {
        return resolvedComplaints;
    }

    public long getAssignedAreas() {
        return assignedAreas;
    }

    public List<SmePriorityWorkItemResponse> getPriorityWorkQueue() {
        return priorityWorkQueue;
    }

    public List<SmeAssignedAreaResponse> getAssignedAreaSummary() {
        return assignedAreaSummary;
    }

    public String getMessage() {
        return message;
    }
}