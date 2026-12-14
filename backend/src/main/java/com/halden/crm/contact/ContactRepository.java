package com.halden.crm.contact;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.List;
import java.util.Optional;

public interface ContactRepository extends JpaRepository<Contact, Long>, JpaSpecificationExecutor<Contact> {
    long countByCompanyId(Long companyId);

    long countByOwnerId(Long ownerId);

    List<Contact> findByCompanyId(Long companyId);

    Optional<Contact> findByEmailIgnoreCase(String email);
}
