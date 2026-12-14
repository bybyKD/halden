package com.halden.crm.company;

import com.halden.crm.common.NotFoundException;
import com.halden.crm.common.PageResponse;
import com.halden.crm.security.AccessScope;
import com.halden.crm.user.User;
import com.halden.crm.user.UserRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class CompanyService {

    private final CompanyRepository companyRepository;
    private final AccessScope accessScope;
    private final UserRepository userRepository;

    public CompanyService(
            CompanyRepository companyRepository,
            AccessScope accessScope,
            UserRepository userRepository
    ) {
        this.companyRepository = companyRepository;
        this.accessScope = accessScope;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public PageResponse<CompanyDto> list(String q, int page, int size) {
        Specification<Company> spec = Specification.where((root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            Long scopedOwner = accessScope.scopedOwnerId();
            if (scopedOwner != null) {
                predicates.add(cb.equal(root.get("owner").get("id"), scopedOwner));
            }

            String needle = normalize(q);
            if (needle != null) {
                String pattern = "%" + escapeLike(needle) + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("name")), pattern, '\\'),
                        cb.like(cb.lower(root.get("domain")), pattern, '\\'),
                        cb.like(cb.lower(root.get("industry")), pattern, '\\')
                ));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        });

        Page<Company> result = companyRepository.findAll(
                spec,
                PageRequest.of(Math.max(0, page), Math.max(1, size), Sort.by(Sort.Direction.DESC, "createdAt"))
        );

        List<Long> ids = result.getContent().stream().map(Company::getId).toList();
        Map<Long, Long> contactCounts = new HashMap<>();
        Map<Long, BigDecimal> openValues = new HashMap<>();
        if (!ids.isEmpty()) {
            companyRepository.contactCountsByCompanyId(ids).forEach(row ->
                    contactCounts.put((Long) row[0], ((Number) row[1]).longValue()));
            companyRepository.openDealValuesByCompanyId(ids).forEach(row ->
                    openValues.put((Long) row[0], (BigDecimal) row[1]));
        }

        return PageResponse.from(result.map(company ->
                toDto(company, contactCounts.getOrDefault(company.getId(), 0L),
                        openValues.getOrDefault(company.getId(), BigDecimal.ZERO))));
    }

    @Transactional(readOnly = true)
    public CompanyDto get(Long id) {
        return toDto(find(id), contactAndOpenValue(id));
    }

    @Transactional
    public CompanyDto create(CompanyInput input) {
        Company company = new Company();
        apply(company, input);
        company.setOwner(accessScope.current());
        companyRepository.save(company);
        return toDto(company, 0L, BigDecimal.ZERO);
    }

    @Transactional
    public CompanyDto update(Long id, CompanyInput input) {
        Company company = find(id);
        apply(company, input);
        return toDto(company, contactAndOpenValue(company.getId()));
    }

    @Transactional
    public CompanyDto reassignOwner(Long id, Long ownerId) {
        Company company = find(id);
        User owner = userRepository.findById(ownerId)
                .orElseThrow(() -> new NotFoundException("User not found"));
        company.setOwner(owner);
        return toDto(company, contactAndOpenValue(company.getId()));
    }

    @Transactional
    public void delete(Long id) {
        Company company = find(id);
        companyRepository.delete(company);
    }

    private Company find(Long id) {
        Company company = companyRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Company not found"));
        accessScope.assertCanAccess(company.getOwner(), "Company not found");
        return company;
    }

    private void apply(Company company, CompanyInput input) {
        company.setName(input.name().trim());
        company.setDomain(input.domain());
        company.setIndustry(input.industry());
        company.setSize(input.size());
        company.setPhone(input.phone());
        company.setWebsite(input.website());
        company.setNotes(input.notes());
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

    private record ContactAndOpenValue(long contactCount, BigDecimal openValue) {
    }

    private ContactAndOpenValue contactAndOpenValue(Long companyId) {
        long contactCount = companyRepository.contactCountsByCompanyId(List.of(companyId)).stream()
                .mapToLong(row -> ((Number) row[1]).longValue())
                .sum();
        BigDecimal openValue = companyRepository.openDealValuesByCompanyId(List.of(companyId)).stream()
                .map(row -> (BigDecimal) row[1])
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        return new ContactAndOpenValue(contactCount, openValue);
    }

    private CompanyDto toDto(Company company, ContactAndOpenValue agg) {
        return toDto(company, agg.contactCount(), agg.openValue());
    }

    private CompanyDto toDto(Company company, long contactCount, BigDecimal openValue) {
        return new CompanyDto(
                company.getId(),
                company.getName(),
                company.getDomain(),
                company.getIndustry(),
                company.getSize(),
                company.getPhone(),
                company.getWebsite(),
                company.getNotes(),
                company.getOwner() != null ? company.getOwner().getId() : null,
                company.getOwner() != null ? company.getOwner().getFullName() : null,
                contactCount,
                openValue,
                company.getCreatedAt(),
                company.getUpdatedAt()
        );
    }
}
