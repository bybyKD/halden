package com.halden.crm.contact;

import com.halden.crm.common.NotFoundException;
import com.halden.crm.common.PageResponse;
import com.halden.crm.company.Company;
import com.halden.crm.company.CompanyRepository;
import com.halden.crm.security.AccessScope;
import com.halden.crm.user.User;
import com.halden.crm.user.UserRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Service
public class ContactService {

    private final ContactRepository contactRepository;
    private final CompanyRepository companyRepository;
    private final AccessScope accessScope;
    private final UserRepository userRepository;

    public ContactService(
            ContactRepository contactRepository,
            CompanyRepository companyRepository,
            AccessScope accessScope,
            UserRepository userRepository
    ) {
        this.contactRepository = contactRepository;
        this.companyRepository = companyRepository;
        this.accessScope = accessScope;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public PageResponse<ContactDto> list(String q, ContactStatus status, Long companyId, int page, int size) {
        Specification<Contact> spec = Specification.where((root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            Long scopedOwner = accessScope.scopedOwnerId();
            if (scopedOwner != null) {
                predicates.add(cb.equal(root.get("owner").get("id"), scopedOwner));
            }

            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }
            if (companyId != null) {
                predicates.add(cb.equal(root.get("company").get("id"), companyId));
            }

            String needle = normalize(q);
            if (needle != null) {
                String pattern = "%" + escapeLike(needle) + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("firstName")), pattern, '\\'),
                        cb.like(cb.lower(root.get("lastName")), pattern, '\\'),
                        cb.like(cb.lower(root.get("email")), pattern, '\\'),
                        cb.like(cb.lower(root.get("title")), pattern, '\\')
                ));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        });

        return PageResponse.from(contactRepository.findAll(
                spec,
                PageRequest.of(Math.max(0, page), Math.max(1, size), Sort.by(Sort.Direction.DESC, "createdAt"))
        ).map(this::toDto));
    }

    @Transactional(readOnly = true)
    public ContactDto get(Long id) {
        return toDto(find(id));
    }

    @Transactional
    public ContactDto create(ContactInput input) {
        Contact contact = new Contact();
        apply(contact, input);
        contact.setOwner(accessScope.current());
        contactRepository.save(contact);
        return toDto(contact);
    }

    @Transactional
    public ContactDto update(Long id, ContactInput input) {
        Contact contact = find(id);
        apply(contact, input);
        return toDto(contact);
    }

    @Transactional
    public ContactDto reassignOwner(Long id, Long ownerId) {
        Contact contact = find(id);
        User owner = userRepository.findById(ownerId)
                .orElseThrow(() -> new NotFoundException("User not found"));
        contact.setOwner(owner);
        return toDto(contact);
    }

    @Transactional
    public void delete(Long id) {
        contactRepository.delete(find(id));
    }

    private Contact find(Long id) {
        Contact contact = contactRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Contact not found"));
        accessScope.assertCanAccess(contact.getOwner(), "Contact not found");
        return contact;
    }

    private void apply(Contact contact, ContactInput input) {
        contact.setFirstName(input.firstName().trim());
        contact.setLastName(input.lastName().trim());
        contact.setEmail(input.email());
        contact.setPhone(input.phone());
        contact.setTitle(input.title());
        contact.setStatus(input.status() != null ? input.status() : ContactStatus.LEAD);
        contact.setNotes(input.notes());
        if (input.companyId() != null) {
            Company company = companyRepository.findById(input.companyId())
                    .orElseThrow(() -> new NotFoundException("Company not found"));
            accessScope.assertCanAccess(company.getOwner(), "Company not found");
            contact.setCompany(company);
        } else {
            contact.setCompany(null);
        }
    }

    private String normalize(String q) {
        if (q == null || q.isBlank()) {
            return null;
        }
        return q.trim().toLowerCase(Locale.ROOT);
    }

    private String escapeLike(String value) {
        return value.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
    }

    private ContactDto toDto(Contact contact) {
        return new ContactDto(
                contact.getId(),
                contact.getFirstName(),
                contact.getLastName(),
                contact.getEmail(),
                contact.getPhone(),
                contact.getTitle(),
                contact.getCompany() != null ? contact.getCompany().getId() : null,
                contact.getCompany() != null ? contact.getCompany().getName() : null,
                contact.getOwner() != null ? contact.getOwner().getId() : null,
                contact.getOwner() != null ? contact.getOwner().getFullName() : null,
                contact.getStatus(),
                contact.getNotes(),
                contact.getCreatedAt(),
                contact.getUpdatedAt()
        );
    }
}
