package com.halden.crm.security;

import com.halden.crm.common.NotFoundException;
import com.halden.crm.user.Role;
import com.halden.crm.user.User;
import com.halden.crm.user.UserRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class AccessScopeTest {

    private UserRepository userRepository;
    private AccessScope accessScope;

    private User rep;
    private User manager;
    private User admin;

    @BeforeEach
    void setUp() {
        rep = user(7L, "rep@halden.dev", Role.REP);
        manager = user(2L, "manager@halden.dev", Role.MANAGER);
        admin = user(1L, "admin@halden.dev", Role.ADMIN);

        userRepository = mock(UserRepository.class);
        when(userRepository.findByEmail(rep.getEmail())).thenReturn(Optional.of(rep));
        when(userRepository.findByEmail(manager.getEmail())).thenReturn(Optional.of(manager));
        when(userRepository.findByEmail(admin.getEmail())).thenReturn(Optional.of(admin));

        accessScope = new AccessScope(new CurrentUser(userRepository));
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    private void signIn(User user) {
        var token = new UsernamePasswordAuthenticationToken(
                user.getEmail(), null, java.util.List.of());
        SecurityContextHolder.getContext().setAuthentication(token);
    }

    private User user(Long id, String email, Role role) {
        User user = new User();
        user.setId(id);
        user.setEmail(email);
        user.setFullName(email);
        user.setRole(role);
        return user;
    }

    @Test
    void repIsScopedToSelf() {
        signIn(rep);
        assertFalse(accessScope.privileged());
        assertEquals(7L, accessScope.scopedOwnerId());
    }

    @Test
    void managerAndAdminAreUnscoped() {
        signIn(manager);
        assertTrue(accessScope.privileged());
        assertNull(accessScope.scopedOwnerId());

        signIn(admin);
        assertTrue(accessScope.privileged());
        assertNull(accessScope.scopedOwnerId());
    }

    @Test
    void repPassesOwnRecordAndFailsOthers() {
        signIn(rep);
        accessScope.assertCanAccess(rep, "Deal not found"); // no exception
        assertThrows(NotFoundException.class, () -> accessScope.assertCanAccess(admin, "Deal not found"));
        assertThrows(NotFoundException.class, () -> accessScope.assertCanAccess(null, "Deal not found"));
    }

    @Test
    void privilegedUserPassesAnyRecord() {
        signIn(manager);
        accessScope.assertCanAccess(rep, "Deal not found");
        accessScope.assertCanAccess(null, "Deal not found");
    }
}
