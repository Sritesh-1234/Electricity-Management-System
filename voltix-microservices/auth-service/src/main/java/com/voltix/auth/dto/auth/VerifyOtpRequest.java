package com.voltix.auth.dto.auth;

public class VerifyOtpRequest {

    private String otpSessionId;
    private String otpCode;

    public VerifyOtpRequest() {
    }

    public String getOtpSessionId() {
        return otpSessionId;
    }

    public void setOtpSessionId(String otpSessionId) {
        this.otpSessionId = otpSessionId;
    }

    public String getOtpCode() {
        return otpCode;
    }

    public void setOtpCode(String otpCode) {
        this.otpCode = otpCode;
    }
}