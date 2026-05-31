

package com.voltix.sme.dto.sme;

public class SmeAssignedAreaResponse {

    private String areaName;
    private long complaintCount;

    public SmeAssignedAreaResponse() {
    }

    public SmeAssignedAreaResponse(String areaName, long complaintCount) {
        this.areaName = areaName;
        this.complaintCount = complaintCount;
    }

    public String getAreaName() {
        return areaName;
    }

    public long getComplaintCount() {
        return complaintCount;
    }
}