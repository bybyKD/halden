package com.halden.crm.deal;

import com.halden.crm.common.NotFoundException;
import com.halden.crm.common.PageResponse;
import com.halden.crm.company.Company;
import com.halden.crm.company.CompanyRepository;
import com.halden.crm.contact.Contact;
import com.halden.crm.contact.ContactRepository;
import com.halden.crm.security.AccessScope;
import com.halden.crm.user.User;
import com.halden.crm.user.UserRepository;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Service
public class DealService {

    private final DealRepository dealRepository;
    private final CompanyRepository companyRepository;
    private final ContactRepository contactRepository;
    private final AccessScope accessScope;
    private final UserRepository userRepository;

    public DealService(
            DealRepository dealRepository,
            CompanyRepository companyRepository,
            ContactRepository contactRepository,
            AccessScope accessScope,
            UserRepository userRepository
    ) {
        this.dealRepository = dealRepository;
        this.companyRepository = companyRepository;
        this.contactRepository = contactRepository;
        this.accessScope = accessScope;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public PageResponse<DealDto> list(String q, DealStage stage, Long ownerId, int page, int size) {
        Specification<Deal> spec = Specification.where((root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            Long scopedOwner = accessScope.scopedOwnerId();
            if (scopedOwner != null) {
                predicates.add(cb.equal(root.get("owner").get("id"), scopedOwner));
            }

            if (stage != null) {
                predicates.add(cb.equal(root.get("stage"), stage));
            }
            if (ownerId != null) {
                predicates.add(cb.equal(root.get("owner").get("id"), ownerId));
            }

            String needle = normalize(q);
            if (needle != null) {
                String pattern = "%" + escapeLike(needle) + "%";
                Join<Deal, Company> company = root.join("company", JoinType.LEFT);
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("title")), pattern, '\\'),
                        cb.like(cb.lower(company.get("name")), pattern, '\\')
                ));
            }

            query.distinct(true);
            return cb.and(predicates.toArray(new Predicate[0]));
        });

        return PageResponse.from(dealRepository.findAll(
                spec,
                PageRequest.of(Math.max(0, page), Math.max(1, size), Sort.by(Sort.Direction.DESC, "createdAt"))
        ).map(this::toDto));
    }

    @Transactional(readOnly = true)
    public DealDto get(Long id) {
        return toDto(find(id));
    }

    @Transactional
    public DealDto create(DealInput input) {
        Deal deal = new Deal();
        apply(deal, input);
        deal.setOwner(accessScope.current());
        dealRepository.save(deal);
        return toDto(deal);
    }

    @Transactional
    public DealDto update(Long id, DealInput input) {
        Deal deal = find(id);
        apply(deal, input);
        return toDto(deal);
    }

    @Transactional
    public DealDto updateStage(Long id, DealStage stage) {
        Deal deal = find(id);
        deal.setStage(stage);
        applyClosedAt(deal, stage);
        return toDto(deal);
    }

    @Transactional
    public DealDto reassignOwner(Long id, Long ownerId) {
        Deal deal = find(id);
        User owner = userRepository.findById(ownerId)
                .orElseThrow(() -> new NotFoundException("User not found"));
        deal.setOwner(owner);
        return toDto(deal);
    }

    @Transactional
    public void delete(Long id) {
        dealRepository.delete(find(id));
    }

    private Deal find(Long id) {
        Deal deal = dealRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Deal not found"));
        accessScope.assertCanAccess(deal.getOwner(), "Deal not found");
        return deal;
    }

    private void apply(Deal deal, DealInput input) {
        deal.setTitle(input.title().trim());
        deal.setAmount(input.amount());
        deal.setCurrency(input.currency() != null && !input.currency().isBlank() ? input.currency() : "USD");
        DealStage stage = input.stage() != null ? input.stage() : DealStage.LEAD;
        deal.setStage(stage);
        deal.setProbability(input.probability());
        deal.setExpectedCloseDate(input.expectedCloseDate());
        deal.setNotes(input.notes());
        applyClosedAt(deal, stage);

        if (input.companyId() != null) {
            Company company = companyRepository.findById(input.companyId())
                    .orElseThrow(() -> new NotFoundException("Company not found"));
            accessScope.assertCanAccess(company.getOwner(), "Company not found");
            deal.setCompany(company);
        } else {
            deal.setCompany(null);
        }

        if (input.primaryContactId() != null) {
            Contact contact = contactRepository.findById(input.primaryContactId())
                    .orElseThrow(() -> new NotFoundException("Contact not found"));
            accessScope.assertCanAccess(contact.getOwner(), "Contact not found");
            deal.setPrimaryContact(contact);
        } else {
            deal.setPrimaryContact(null);
        }
    }

    private void applyClosedAt(Deal deal, DealStage stage) {
        if (stage == DealStage.WON || stage == DealStage.LOST) {
            if (deal.getClosedAt() == null) {
                deal.setClosedAt(Instant.now());
            }
        } else {
            deal.setClosedAt(null);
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

    private DealDto toDto(Deal deal) {
        return new DealDto(
                deal.getId(),
                deal.getTitle(),
                deal.getAmount(),
                deal.getCurrency(),
                deal.getStage(),
                deal.getProbability(),
                deal.getExpectedCloseDate(),
                deal.getCompany() != null ? deal.getCompany().getId() : null,
                deal.getCompany() != null ? deal.getCompany().getName() : null,
                deal.getPrimaryContact() != null ? deal.getPrimaryContact().getId() : null,
                deal.getPrimaryContact() != null
                        ? deal.getPrimaryContact().getFirstName() + " " + deal.getPrimaryContact().getLastName()
                        : null,
                deal.getOwner() != null ? deal.getOwner().getId() : null,
                deal.getOwner() != null ? deal.getOwner().getFullName() : null,
                deal.getNotes(),
                deal.getClosedAt(),
                deal.getCreatedAt(),
                deal.getUpdatedAt()
        );
    }
}
