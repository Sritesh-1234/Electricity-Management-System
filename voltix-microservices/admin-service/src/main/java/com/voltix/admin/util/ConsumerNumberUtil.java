package com.voltix.admin.util;

import java.util.concurrent.ThreadLocalRandom;
import java.util.function.Predicate;

/**
 * Generates unique 13-digit consumer numbers for admin consumer linking.
 */
public final class ConsumerNumberUtil {

    private static final int CONSUMER_NUMBER_LENGTH = 13;
    private static final int MAX_GENERATION_ATTEMPTS = 50;

    private ConsumerNumberUtil() {
    }

    /**
     * Returns trimmed manual number when provided; otherwise generates a unique 13-digit value.
     */
    public static String resolveConsumerNumber(String requestedNumber, Predicate<String> existsInDatabase) {
        String trimmed = requestedNumber == null ? "" : requestedNumber.trim();

        if (!trimmed.isEmpty()) {
            if (!ValidationUtil.isValidConsumerNumber(trimmed)) {
                throw new IllegalArgumentException("INVALID_CONSUMER_NUMBER");
            }
            return trimmed;
        }

        return generateUniqueConsumerNumber(existsInDatabase);
    }

    public static String generateUniqueConsumerNumber(Predicate<String> existsInDatabase) {
        for (int attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
            String candidate = randomThirteenDigitNumber();
            if (!existsInDatabase.test(candidate)) {
                return candidate;
            }
        }
        throw new IllegalStateException("UNABLE_TO_GENERATE_UNIQUE_CONSUMER_NUMBER");
    }

    private static String randomThirteenDigitNumber() {
        ThreadLocalRandom random = ThreadLocalRandom.current();
        StringBuilder builder = new StringBuilder(CONSUMER_NUMBER_LENGTH);
        // First digit 1–9 so the value is always 13 digits without leading-zero collapse.
        builder.append(1 + random.nextInt(9));
        for (int i = 1; i < CONSUMER_NUMBER_LENGTH; i++) {
            builder.append(random.nextInt(10));
        }
        return builder.toString();
    }
}
