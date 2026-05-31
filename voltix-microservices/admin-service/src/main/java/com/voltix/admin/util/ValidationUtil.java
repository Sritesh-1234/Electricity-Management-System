
package com.voltix.admin.util;

public class ValidationUtil {

    private ValidationUtil() {
    }

    public static boolean isValidConsumerNumber(String consumerNumber) {
        return consumerNumber != null && consumerNumber.matches("\\d{13}");
    }

    public static boolean isValidFullName(String fullName) {
        return fullName != null
                && fullName.trim().length() > 0
                && fullName.length() <= 50
                && fullName.matches("[A-Za-z ]+");
    }

    public static boolean isValidAddress(String address) {
        return address != null && address.trim().length() >= 10;
    }

    public static boolean isValidEmail(String email) {
        return email != null
                && email.matches("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+$");
    }

    public static boolean isValidMobile(String mobileNumber) {
        return mobileNumber != null && mobileNumber.matches("\\d{10}");
    }

    public static boolean isValidUsername(String username) {
        return username != null
                && username.length() >= 5
                && username.length() <= 20;
    }

    public static boolean isStrongPassword(String password) {
        return password != null
                && password.length() >= 8
                && password.matches(".*[A-Z].*")
                && password.matches(".*[a-z].*")
                && password.matches(".*\\d.*")
                && password.matches(".*[^A-Za-z0-9].*");
    }
}