

package com.voltix.admin.dto.admin;

public class UpdateConnectionStatusRequest {

    private String connectionStatus;

    public UpdateConnectionStatusRequest() {
    }

    public String getConnectionStatus() {
        return connectionStatus;
    }

    public void setConnectionStatus(String connectionStatus) {
        this.connectionStatus = connectionStatus;
    }
}