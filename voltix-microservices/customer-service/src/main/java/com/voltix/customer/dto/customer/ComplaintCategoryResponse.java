


package com.voltix.customer.dto.customer;

import java.util.List;

public class ComplaintCategoryResponse {

    private String complaintType;
    private List<String> categories;

    public ComplaintCategoryResponse() {
    }

    public ComplaintCategoryResponse(String complaintType, List<String> categories) {
        this.complaintType = complaintType;
        this.categories = categories;
    }

    public ComplaintCategoryResponse(Object object, String string) {
		// TODO Auto-generated constructor stub
	}

	public String getComplaintType() {
        return complaintType;
    }

    public List<String> getCategories() {
        return categories;
    }
}