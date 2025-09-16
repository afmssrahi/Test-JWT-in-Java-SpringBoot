package com.example.backend.controller;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/member")
public class MemberController {

    @GetMapping
    public String getMember(Authentication authentication) {
        if (authentication != null) {
            // Show username and roles for debugging
            return "Welcome " + authentication.getName() +
                    "! Roles: " + authentication.getAuthorities();
        } else {
            return "Unauthorized: You do not have access to this page";
        }
    }
}
