package com.quanao.config;

import com.quanao.auth.User;
import com.quanao.auth.UserRepository;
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
    public void run(String... args) {
        if (!userRepository.existsByUsername("admin")) {
            User owner = new User(
                    "admin",
                    passwordEncoder.encode("admin123"),
                    "Chủ tiệm",
                    "OWNER"
            );
            userRepository.save(owner);
        }
    }
}
