package com.voltix.admin.util;

import java.security.SecureRandom;
import java.util.regex.Pattern;

public class PasswordUtil {

    private static final SecureRandom RANDOM = new SecureRandom();

    private static final String UPPERCASE = "ABCDEFGHJKLMNPQRSTUVWXYZ";
    private static final String LOWERCASE = "abcdefghjkmnpqrstuvwxyz";
    private static final String DIGITS = "23456789";
    private static final String SPECIAL = "@$!%*?&";
    private static final String ALL_CHARS = UPPERCASE + LOWERCASE + DIGITS + SPECIAL;

    private static final int DEFAULT_PASSWORD_LENGTH = 12;

    /** Matches frontend policy: upper, lower, digit, special from @$!%*?&, min 8 chars. */
    private static final Pattern COMPLIANT_PASSWORD_PATTERN = Pattern.compile(
            "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$");

    private PasswordUtil() {
    }

    public static String generateOtp() {
        int number = 100000 + RANDOM.nextInt(900000);
        return String.valueOf(number);
    }

    /**
     * Generates a random temporary password that always satisfies password policy.
     * {@code fullName} and {@code mobileNumber} are accepted for API compatibility only.
     */
    public static String generateDefaultPassword(String fullName, String mobileNumber) {
        return generateCompliantRandomPassword(DEFAULT_PASSWORD_LENGTH);
    }

    public static String generateCompliantRandomPassword(int length) {
        int targetLength = Math.max(8, length);

        for (int attempt = 0; attempt < 10; attempt++) {
            String password = buildRandomPassword(targetLength);
            if (COMPLIANT_PASSWORD_PATTERN.matcher(password).matches()
                    && ValidationUtil.isStrongPassword(password)) {
                return password;
            }
        }

        throw new IllegalStateException("Unable to generate a compliant temporary password.");
    }

    private static String buildRandomPassword(int length) {
        char[] password = new char[length];
        password[0] = randomChar(UPPERCASE);
        password[1] = randomChar(LOWERCASE);
        password[2] = randomChar(DIGITS);
        password[3] = randomChar(SPECIAL);

        for (int i = 4; i < length; i++) {
            password[i] = randomChar(ALL_CHARS);
        }

        shuffle(password);
        return new String(password);
    }

    private static char randomChar(String source) {
        return source.charAt(RANDOM.nextInt(source.length()));
    }

    private static void shuffle(char[] chars) {
        for (int i = chars.length - 1; i > 0; i--) {
            int j = RANDOM.nextInt(i + 1);
            char temp = chars[i];
            chars[i] = chars[j];
            chars[j] = temp;
        }
    }
}
