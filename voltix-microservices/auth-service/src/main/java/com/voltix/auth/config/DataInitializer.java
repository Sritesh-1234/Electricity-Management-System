package com.voltix.auth.config;

import com.voltix.auth.entity.Role;
import com.voltix.auth.entity.User;
import com.voltix.auth.entity.UserStatus;
import com.voltix.auth.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) throws Exception {
        if (!userRepository.existsByUsername("admin@test.com")) {
            User admin = new User(
                    "admin@test.com",
                    passwordEncoder.encode("Admin@123"),
                    Role.ADMIN,
                    false,
                    UserStatus.ACTIVE
            );
            userRepository.save(admin);
            System.out.println("Admin user created: admin@test.com / Admin@123");
        }

        if (!userRepository.existsByUsername("sme@test.com")) {
            User sme = new User(
                    "sme@test.com",
                    passwordEncoder.encode("Sme@1234"),
                    Role.SME,
                    false,
                    UserStatus.ACTIVE
            );
            userRepository.save(sme);
            System.out.println("SME user created: sme@test.com / Sme@1234");
        }
    }
}
