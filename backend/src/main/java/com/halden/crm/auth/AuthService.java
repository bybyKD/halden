package com.halden.crm.auth;

import com.halden.crm.common.BadRequestException;
import com.halden.crm.security.JwtService;
import com.halden.crm.user.Role;
import com.halden.crm.user.User;
import com.halden.crm.user.UserDto;
import com.halden.crm.user.UserRepository;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            AuthenticationManager authenticationManager,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.authenticationManager = authenticationManager;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional(readOnly = true)
    public AuthResponse login(String email, String password) {
        String normalized = email.trim().toLowerCase(Locale.ROOT);
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(normalized, password));
        User user = userRepository.findByEmail(normalized)
                .orElseThrow(() -> new BadRequestException("Account not found"));
        return new AuthResponse(jwtService.generateToken(user), UserDto.from(user));
    }

    @Transactional
    public AuthResponse register(String fullName, String email, String password) {
        String normalized = email.trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmail(normalized)) {
            throw new BadRequestException("An account with this email already exists");
        }
        User user = new User();
        user.setFullName(fullName.trim());
        user.setEmail(normalized);
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setRole(Role.REP);
        userRepository.save(user);
        return new AuthResponse(jwtService.generateToken(user), UserDto.from(user));
    }
}
