

package com.voltix.auth.dto.auth;

public class ForgotPasswordResponse {

    private String otpSessionId;
    private String message;

    public ForgotPasswordResponse() {
    }

    public ForgotPasswordResponse(String otpSessionId, String message) {
        this.otpSessionId = otpSessionId;
        this.message = message;
    }

    public String getOtpSessionId() {
        return otpSessionId;
    }

    public void setOtpSessionId(String otpSessionId) {
        this.otpSessionId = otpSessionId;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}
