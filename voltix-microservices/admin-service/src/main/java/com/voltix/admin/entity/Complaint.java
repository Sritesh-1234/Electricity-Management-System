

package com.voltix.admin.entity;

import java.time.LocalDateTime;

import jakarta.persistence.*;

@Entity
@Table(name = "complaints")
public class Complaint {

    @Id
    @Column(length = 30)
    private String complaintId;

    @ManyToOne
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @ManyToOne
    @JoinColumn(name = "consumer_number", nullable = false)
    private Consumer consumer;

    @Column(nullable = false, length = 50)
    private String complaintType;

    @Column(nullable = false, length = 50)
    private String category;

    @Column(nullable = false, length = 1000)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private PreferredContactMethod preferredContactMethod;

    @Column(nullable = false, length = 100)
    private String contactEmail;

    @Column(nullable = false, length = 15)
    private String contactMobile;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ComplaintStatus status;
    
    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private ComplaintPriority priority = ComplaintPriority.MEDIUM;

    @Column(nullable = false)
    private LocalDateTime submissionDate;

    @Column(nullable = false)
    private LocalDateTime lastUpdatedDate;

    @Column(length = 1000)
    private String notes;

    @Column(length = 100)
    private String estimatedResolutionTime;

    public Complaint() {
    }

    public Complaint(String complaintId, Customer customer, Consumer consumer,
                     String complaintType, String category, String description,
                     PreferredContactMethod preferredContactMethod,
                     String contactEmail, String contactMobile,
                     ComplaintStatus status,ComplaintPriority priority , LocalDateTime submissionDate,
                     LocalDateTime lastUpdatedDate, String estimatedResolutionTime) {
        this.complaintId = complaintId;
        this.customer = customer;
        this.consumer = consumer;
        this.complaintType = complaintType;
        this.category = category;
        this.description = description;
        this.preferredContactMethod = preferredContactMethod;
        this.contactEmail = contactEmail;
        this.contactMobile = contactMobile;
        this.status = status;
        this.priority = ComplaintPriority.MEDIUM;
        this.submissionDate = submissionDate;
        this.lastUpdatedDate = lastUpdatedDate;
        this.estimatedResolutionTime = estimatedResolutionTime;
    }

    public String getComplaintId() {
        return complaintId;
    }

    public Customer getCustomer() {
        return customer;
    }

    public Consumer getConsumer() {
        return consumer;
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

    public PreferredContactMethod getPreferredContactMethod() {
        return preferredContactMethod;
    }

    public String getContactEmail() {
        return contactEmail;
    }

    public String getContactMobile() {
        return contactMobile;
    }

    public ComplaintStatus getStatus() {
        return status;
    }
    public ComplaintPriority getPriority() {
        return priority;
    }

    public LocalDateTime getSubmissionDate() {
        return submissionDate;
    }

    public LocalDateTime getLastUpdatedDate() {
        return lastUpdatedDate;
    }

    public String getNotes() {
        return notes;
    }

    public String getEstimatedResolutionTime() {
        return estimatedResolutionTime;
    }

    public void setComplaintId(String complaintId) {
        this.complaintId = complaintId;
    }

    public void setCustomer(Customer customer) {
        this.customer = customer;
    }

    public void setConsumer(Consumer consumer) {
        this.consumer = consumer;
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

    public void setPreferredContactMethod(PreferredContactMethod preferredContactMethod) {
        this.preferredContactMethod = preferredContactMethod;
    }

    public void setContactEmail(String contactEmail) {
        this.contactEmail = contactEmail;
    }

    public void setContactMobile(String contactMobile) {
        this.contactMobile = contactMobile;
    }

    public void setStatus(ComplaintStatus status) {
        this.status = status;
    }
    
    public void setPriority(ComplaintPriority priority) {
        this.priority = priority;
    }

    public void setSubmissionDate(LocalDateTime submissionDate) {
        this.submissionDate = submissionDate;
    }

    public void setLastUpdatedDate(LocalDateTime lastUpdatedDate) {
        this.lastUpdatedDate = lastUpdatedDate;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public void setEstimatedResolutionTime(String estimatedResolutionTime) {
        this.estimatedResolutionTime = estimatedResolutionTime;
    }
}