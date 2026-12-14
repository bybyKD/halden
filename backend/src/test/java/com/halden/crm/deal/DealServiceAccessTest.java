package com.halden.crm.deal;

import com.halden.crm.common.NotFoundException;
import com.halden.crm.company.Company;
import com.halden.crm.company.CompanyRepository;
import com.halden.crm.contact.ContactRepository;
import com.halden.crm.security.AccessScope;
import com.halden.crm.security.CurrentUser;
import com.halden.crm.user.Role;
import com.halden.crm.user.User;
import com.halden.crm.user.UserRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class DealServiceAccessTest {

    private DealRepository dealRepository;
    private CompanyRepository companyRepository;
    private ContactRepository contactRepository;
    private UserRepository userRepository;
    private DealService service;

    private User rep;
    private User admin;
    private Deal repDeal;
    private Deal adminDeal;

    @BeforeEach
    void setUp() {
        rep = user(7L, "rep@halden.dev", Role.REP);
        admin = user(1L, "admin@halden.dev", Role.ADMIN);

        dealRepository = mock(DealRepository.class);
        companyRepository = mock(CompanyRepository.class);
        contactRepository = mock(ContactRepository.class);
        userRepository = mock(UserRepository.class);

        CurrentUser currentUser = new CurrentUser(userRepository);
        AccessScope accessScope = new AccessScope(currentUser);
        service = new DealService(dealRepository, companyRepository, contactRepository, accessScope, userRepository);

        repDeal = deal(10L, "Rep deal", rep);
        adminDeal = deal(20L, "Admin deal", admin);

        when(dealRepository.findById(10L)).thenReturn(Optional.of(repDeal));
        when(dealRepository.findById(20L)).thenReturn(Optional.of(adminDeal));
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    private void signIn(User user) {
        when(userRepository.findByEmail(user.getEmail())).thenReturn(Optional.of(user));
        var token = new UsernamePasswordAuthenticationToken(user.getEmail(), null, java.util.List.of());
        SecurityContextHolder.getContext().setAuthentication(token);
    }

    @Test
    void repCanGetOwnDeal() {
        signIn(rep);
        DealDto dto = service.get(10L);
        assertEquals("Rep deal", dto.title());
    }

    @Test
    void repCannotGetAnotherUsersDeal() {
        signIn(rep);
        NotFoundException ex = assertThrows(NotFoundException.class, () -> service.get(20L));
        assertEquals("Deal not found", ex.getMessage());
    }

    @Test
    void adminCanGetAnyDeal() {
        signIn(admin);
        assertEquals("Admin deal", service.get(20L).title());
        assertEquals("Rep deal", service.get(10L).title());
    }

    @Test
    void repCannotMoveAnotherUsersDeal() {
        signIn(rep);
        assertThrows(NotFoundException.class, () -> service.updateStage(20L, DealStage.WON));
    }

    @Test
    void repListIsScopedToOwnDeals() {
        signIn(rep);
        when(dealRepository.findAll(any(Specification.class), any(Pageable.class)))
                .thenReturn(new org.springframework.data.domain.PageImpl<>(java.util.List.of(repDeal)));
        var page = service.list("x", null, null, 0, 20);
        assertEquals(1, page.totalElements());
        assertEquals("Rep deal", page.content().get(0).title());
    }

    private User user(Long id, String email, Role role) {
        User user = new User();
        user.setId(id);
        user.setEmail(email);
        user.setFullName(email);
        user.setRole(role);
        return user;
    }

    private Deal deal(Long id, String title, User owner) {
        Deal deal = new Deal();
        deal.setId(id);
        deal.setTitle(title);
        deal.setAmount(new BigDecimal("1000"));
        deal.setCurrency("USD");
        deal.setStage(DealStage.LEAD);
        deal.setOwner(owner);
        return deal;
    }
}
