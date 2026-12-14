package com.halden.crm.security;

import com.halden.crm.user.Role;
import com.halden.crm.user.User;
import org.junit.jupiter.api.Test;
import org.springframework.security.core.userdetails.UserDetails;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

class JwtServiceTest {

    private final JwtService jwtService =
            new JwtService("0123456789abcdef0123456789abcdef", 60_000);

    private User user() {
        User user = new User();
        user.setEmail("admin@halden.dev");
        user.setFullName("Halden Admin");
        user.setRole(Role.ADMIN);
        return user;
    }

    private UserDetails userDetails() {
        return org.springframework.security.core.userdetails.User
                .withUsername("admin@halden.dev")
                .password("secret")
                .roles("ADMIN")
                .build();
    }

    @Test
    void generatesAndValidatesToken() {
        String token = jwtService.generateToken(user());

        assertNotNull(token);
        assertEquals("admin@halden.dev", jwtService.extractUsername(token));
        assertTrue(jwtService.isValid(token, userDetails()));
    }

    @Test
    void rejectsTokenForDifferentUser() {
        String token = jwtService.generateToken(user());

        UserDetails other = org.springframework.security.core.userdetails.User
                .withUsername("someone@else.com")
                .password("secret")
                .roles("REP")
                .build();

        assertFalse(jwtService.isValid(token, other));
    }

    @Test
    void rejectsMalformedToken() {
        assertFalse(jwtService.isValid("not-a-real-token", userDetails()));
    }
}
