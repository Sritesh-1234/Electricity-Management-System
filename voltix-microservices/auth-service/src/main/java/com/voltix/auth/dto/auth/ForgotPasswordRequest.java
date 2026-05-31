

package com.voltix.auth.dto.auth;

public class ForgotPasswordRequest {

    private String userIdOrEmail;

    public ForgotPasswordRequest() {
    }

    public String getUserIdOrEmail() {
        return userIdOrEmail;
    }

    public void setUserIdOrEmail(String userIdOrEmail) {
        this.userIdOrEmail = userIdOrEmail;
    }
}