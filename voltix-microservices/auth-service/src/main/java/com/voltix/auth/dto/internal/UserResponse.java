package com.voltix.auth.dto.internal;

public class UserResponse {

    private Long id;
    private String username;
    private String role;
    private String status;
    private String passwordHash;
    private boolean mustChangePassword;

    public UserResponse() {
    }

    public UserResponse(Long id, String username, String role, String status,
                        String passwordHash, boolean mustChangePassword) {
        this.id = id;
        this.username = username;
        this.role = role;
        this.status = status;
        this.passwordHash = passwordHash;
        this.mustChangePassword = mustChangePassword;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }
    public boolean isMustChangePassword() { return mustChangePassword; }
    public void setMustChangePassword(boolean mustChangePassword) { this.mustChangePassword = mustChangePassword; }
}
