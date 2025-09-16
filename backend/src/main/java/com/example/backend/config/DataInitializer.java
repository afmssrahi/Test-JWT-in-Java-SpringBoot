package com.example.backend.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.example.backend.entity.User;
import com.example.backend.repository.UserRepository;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner init(UserRepository userRepo, PasswordEncoder encoder) {
        return args -> {
            if (userRepo.findByUsername("member").isEmpty()) {
                userRepo.save(new User(null, "member", encoder.encode("pass123"), "MEMBER"));
                userRepo.save(new User(null, "manager", encoder.encode("pass123"), "MANAGER"));
                userRepo.save(new User(null, "admin", encoder.encode("pass123"), "ADMIN"));
                userRepo.save(new User(null, "superadmin", encoder.encode("pass123"), "SUPER_ADMIN"));
            }
        };
    }
}

