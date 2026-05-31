

package com.voltix.customer.dto.customer;

public class ComplaintRegistrationRequest {

    private String consumerNumber;
    private String complaintType;
    private String category;
    private String description;
    private String preferredContactMethod;
    private String contactEmail;
    private String contactMobile;

    public ComplaintRegistrationRequest() {
    }

    public String getConsumerNumber() {
        return consumerNumber;
    }

    public String getComplaintType() {
        return complaintType;
    }

    public String getCategory() {
        return category;
    }

    public String getDescription() {
        return description;
    }

    public String getPreferredContactMethod() {
        return preferredContactMethod;
    }

    public String getContactEmail() {
        return contactEmail;
    }

    public String getContactMobile() {
        return contactMobile;
    }

    public void setConsumerNumber(String consumerNumber) {
        this.consumerNumber = consumerNumber;
    }

    public void setComplaintType(String complaintType) {
        this.complaintType = complaintType;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public void setPreferredContactMethod(String preferredContactMethod) {
        this.preferredContactMethod = preferredContactMethod;
    }

    public void setContactEmail(String contactEmail) {
        this.contactEmail = contactEmail;
    }

    public void setContactMobile(String contactMobile) {
        this.contactMobile = contactMobile;
    }
}
