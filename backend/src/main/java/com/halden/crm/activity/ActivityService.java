package com.halden.crm.activity;

import com.halden.crm.common.NotFoundException;
import com.halden.crm.common.PageResponse;
import com.halden.crm.company.Company;
import com.halden.crm.company.CompanyRepository;
import com.halden.crm.contact.Contact;
import com.halden.crm.contact.ContactRepository;
import com.halden.crm.deal.Deal;
import com.halden.crm.deal.DealRepository;
import com.halden.crm.security.AccessScope;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class ActivityService {

    private final ActivityRepository activityRepository;
    private final ContactRepository contactRepository;
    private final DealRepository dealRepository;
    private final CompanyRepository companyRepository;
    private final AccessScope accessScope;

    public ActivityService(
            ActivityRepository activityRepository,
            ContactRepository contactRepository,
            DealRepository dealRepository,
            CompanyRepository companyRepository,
            AccessScope accessScope
    ) {
        this.activityRepository = activityRepository;
        this.contactRepository = contactRepository;
        this.dealRepository = dealRepository;
        this.companyRepository = companyRepository;
        this.accessScope = accessScope;
    }

    @Transactional(readOnly = true)
    public PageResponse<ActivityDto> list(Boolean completed, String due, int page, int size) {
        Specification<Activity> spec = Specification.where((root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            Long scopedOwner = accessScope.scopedOwnerId();
            if (scopedOwner != null) {
                predicates.add(cb.equal(root.get("owner").get("id"), scopedOwner));
            }

            LocalDateTime now = LocalDateTime.now();
            LocalDateTime startOfDay = LocalDate.now().atStartOfDay();
            LocalDateTime endOfDay = startOfDay.plusDays(1);

            if ("today".equalsIgnoreCase(due)) {
                predicates.add(cb.isNull(root.get("completedAt")));
                predicates.add(cb.isNotNull(root.get("dueAt")));
                predicates.add(cb.greaterThanOrEqualTo(root.get("dueAt"), startOfDay));
                predicates.add(cb.lessThan(root.get("dueAt"), endOfDay));
            } else if ("overdue".equalsIgnoreCase(due)) {
                predicates.add(cb.isNull(root.get("completedAt")));
                predicates.add(cb.isNotNull(root.get("dueAt")));
                predicates.add(cb.lessThan(root.get("dueAt"), now));
            } else if (completed != null) {
                predicates.add(completed
                        ? cb.isNotNull(root.get("completedAt"))
                        : cb.isNull(root.get("completedAt")));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        });

        Sort sort = Sort.by(Sort.Direction.ASC, "dueAt").and(Sort.by(Sort.Direction.DESC, "createdAt"));
        return PageResponse.from(activityRepository.findAll(
                spec,
                PageRequest.of(Math.max(0, page), Math.max(1, size), sort)
        ).map(this::toDto));
    }

    @Transactional
    public ActivityDto create(ActivityInput input) {
        Activity activity = new Activity();
        apply(activity, input);
        activity.setOwner(accessScope.current());
        activityRepository.save(activity);
        return toDto(activity);
    }

    @Transactional
    public ActivityDto update(Long id, ActivityInput input) {
        Activity activity = find(id);
        apply(activity, input);
        return toDto(activity);
    }

    @Transactional
    public ActivityDto setCompleted(Long id, boolean completed) {
        Activity activity = find(id);
        activity.setCompletedAt(completed ? Instant.now() : null);
        return toDto(activity);
    }

    @Transactional
    public void delete(Long id) {
        activityRepository.delete(find(id));
    }

    private Activity find(Long id) {
        Activity activity = activityRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Activity not found"));
        accessScope.assertCanAccess(activity.getOwner(), "Activity not found");
        return activity;
    }

    private void apply(Activity activity, ActivityInput input) {
        activity.setType(input.type());
        activity.setSubject(input.subject().trim());
        activity.setDescription(input.description());
        activity.setDueAt(input.dueAt());

        if (input.contactId() != null) {
            Contact contact = contactRepository.findById(input.contactId())
                    .orElseThrow(() -> new NotFoundException("Contact not found"));
            accessScope.assertCanAccess(contact.getOwner(), "Contact not found");
            activity.setContact(contact);
        } else {
            activity.setContact(null);
        }

        if (input.dealId() != null) {
            Deal deal = dealRepository.findById(input.dealId())
                    .orElseThrow(() -> new NotFoundException("Deal not found"));
            accessScope.assertCanAccess(deal.getOwner(), "Deal not found");
            activity.setDeal(deal);
        } else {
            activity.setDeal(null);
        }

        if (input.companyId() != null) {
            Company company = companyRepository.findById(input.companyId())
                    .orElseThrow(() -> new NotFoundException("Company not found"));
            accessScope.assertCanAccess(company.getOwner(), "Company not found");
            activity.setCompany(company);
        } else {
            activity.setCompany(null);
        }
    }

    private ActivityDto toDto(Activity activity) {
        return new ActivityDto(
                activity.getId(),
                activity.getType(),
                activity.getSubject(),
                activity.getDescription(),
                activity.getDueAt(),
                activity.getCompletedAt(),
                activity.getContact() != null ? activity.getContact().getId() : null,
                activity.getContact() != null
                        ? activity.getContact().getFirstName() + " " + activity.getContact().getLastName()
                        : null,
                activity.getDeal() != null ? activity.getDeal().getId() : null,
                activity.getDeal() != null ? activity.getDeal().getTitle() : null,
                activity.getCompany() != null ? activity.getCompany().getId() : null,
                activity.getCompany() != null ? activity.getCompany().getName() : null,
                activity.getOwner() != null ? activity.getOwner().getId() : null,
                activity.getOwner() != null ? activity.getOwner().getFullName() : null,
                activity.getCreatedAt(),
                activity.getUpdatedAt()
        );
    }
}
