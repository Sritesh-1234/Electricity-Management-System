
package com.voltix.auth.dto.auth;

public class LoginResponse {

    private String token;
    private Long userId;
    private String username;
    private String role;
    private Long customerId;
    private String customerName;
    private Boolean forcePasswordChange;
    private Long expiresIn;
    private String message;

    public LoginResponse() {
    }

    public LoginResponse(String token, Long userId, String username, String role,
                         Long customerId, String customerName,
                         Boolean forcePasswordChange, Long expiresIn, String message) {
        this.token = token;
        this.userId = userId;
        this.username = username;
        this.role = role;
        this.customerId = customerId;
        this.customerName = customerName;
        this.forcePasswordChange = forcePasswordChange;
        this.expiresIn = expiresIn;
        this.message = message;
    }

    public String getToken() {
        return token;
    }

    public Long getUserId() {
        return userId;
    }

    public String getUsername() {
        return username;
    }

    public String getRole() {
        return role;
    }

    public Long getCustomerId() {
        return customerId;
    }

    public String getCustomerName() {
        return customerName;
    }

    public Boolean getForcePasswordChange() {
        return forcePasswordChange;
    }

    public Long getExpiresIn() {
        return expiresIn;
    }

    public String getMessage() {
        return message;
    }
}
