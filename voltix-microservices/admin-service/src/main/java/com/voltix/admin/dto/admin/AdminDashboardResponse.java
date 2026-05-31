

package com.voltix.admin.dto.admin;

public class AdminDashboardResponse {

    private long totalCustomers;
    private long totalConsumers;
    private long totalBills;
    private long openComplaints;
    private String message;

    public AdminDashboardResponse() {
    }

    public AdminDashboardResponse(long totalCustomers,
                                  long totalConsumers,
                                  long totalBills,
                                  long openComplaints,
                                  String message) {
        this.totalCustomers = totalCustomers;
        this.totalConsumers = totalConsumers;
        this.totalBills = totalBills;
        this.openComplaints = openComplaints;
        this.message = message;
    }

    public long getTotalCustomers() {
        return totalCustomers;
    }

    public void setTotalCustomers(long totalCustomers) {
        this.totalCustomers = totalCustomers;
    }

    public long getTotalConsumers() {
        return totalConsumers;
    }

    public void setTotalConsumers(long totalConsumers) {
        this.totalConsumers = totalConsumers;
    }

    public long getTotalBills() {
        return totalBills;
    }

    public void setTotalBills(long totalBills) {
        this.totalBills = totalBills;
    }

    public long getOpenComplaints() {
        return openComplaints;
    }

    public void setOpenComplaints(long openComplaints) {
        this.openComplaints = openComplaints;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}