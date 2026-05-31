

package com.voltix.customer.dto.customer;

public class DashboardNavigationResponse {

    private String featureName;
    private String apiPath;
    private String description;

    public DashboardNavigationResponse() {
    }

    public DashboardNavigationResponse(String featureName, String apiPath, String description) {
        this.featureName = featureName;
        this.apiPath = apiPath;
        this.description = description;
    }

    public String getFeatureName() {
        return featureName;
    }

    public String getApiPath() {
        return apiPath;
    }

    public String getDescription() {
        return description;
    }
}