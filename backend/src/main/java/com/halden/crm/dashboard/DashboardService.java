package com.halden.crm.dashboard;

import com.halden.crm.activity.Activity;
import com.halden.crm.activity.ActivityRepository;
import com.halden.crm.company.CompanyRepository;
import com.halden.crm.contact.ContactRepository;
import com.halden.crm.deal.Deal;
import com.halden.crm.deal.DealRepository;
import com.halden.crm.deal.DealStage;
import com.halden.crm.security.AccessScope;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.TreeMap;

@Service
public class DashboardService {

    private final DealRepository dealRepository;
    private final ActivityRepository activityRepository;
    private final ContactRepository contactRepository;
    private final CompanyRepository companyRepository;
    private final AccessScope accessScope;

    public DashboardService(
            DealRepository dealRepository,
            ActivityRepository activityRepository,
            ContactRepository contactRepository,
            CompanyRepository companyRepository,
            AccessScope accessScope
    ) {
        this.dealRepository = dealRepository;
        this.activityRepository = activityRepository;
        this.contactRepository = contactRepository;
        this.companyRepository = companyRepository;
        this.accessScope = accessScope;
    }

    private boolean visibleToCurrentUser(com.halden.crm.user.User owner) {
        Long scoped = accessScope.scopedOwnerId();
        return scoped == null || (owner != null && scoped.equals(owner.getId()));
    }

    private List<Deal> visibleDeals() {
        Long scoped = accessScope.scopedOwnerId();
        if (scoped == null) {
            return dealRepository.findAll();
        }
        return dealRepository.findAll((root, query, cb) -> cb.equal(root.get("owner").get("id"), scoped));
    }

    private List<Activity> visibleActivities() {
        Long scoped = accessScope.scopedOwnerId();
        if (scoped == null) {
            return activityRepository.findAll();
        }
        return activityRepository.findAll((root, query, cb) -> cb.equal(root.get("owner").get("id"), scoped));
    }

    private long visibleContactCount() {
        Long scoped = accessScope.scopedOwnerId();
        return scoped == null ? contactRepository.count() : contactRepository.countByOwnerId(scoped);
    }

    private long visibleCompanyCount() {
        Long scoped = accessScope.scopedOwnerId();
        return scoped == null ? companyRepository.count() : companyRepository.countByOwnerId(scoped);
    }

    @Transactional(readOnly = true)
    public DashboardSummary summary() {
        List<Deal> deals = visibleDeals();
        List<Activity> activities = visibleActivities();

        BigDecimal pipelineValue = deals.stream()
                .filter(deal -> isOpen(deal.getStage()))
                .map(Deal::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Instant monthStart = LocalDate.now().withDayOfMonth(1).atStartOfDay(ZoneOffset.UTC).toInstant();
        BigDecimal wonThisMonth = deals.stream()
                .filter(deal -> deal.getStage() == DealStage.WON)
                .filter(deal -> deal.getClosedAt() != null && !deal.getClosedAt().isBefore(monthStart))
                .map(Deal::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long openDeals = deals.stream().filter(deal -> isOpen(deal.getStage())).count();

        List<PipelineStageDto> pipeline = Arrays.stream(DealStage.values())
                .map(stage -> {
                    List<Deal> stageDeals = deals.stream().filter(deal -> deal.getStage() == stage).toList();
                    BigDecimal value = stageDeals.stream()
                            .map(Deal::getAmount)
                            .reduce(BigDecimal.ZERO, BigDecimal::add);
                    return new PipelineStageDto(stage, stageDeals.size(), value);
                })
                .toList();

        LocalDateTime startOfDay = LocalDate.now().atStartOfDay();
        LocalDateTime endOfDay = startOfDay.plusDays(1);
        long dueToday = activities.stream()
                .filter(activity -> activity.getCompletedAt() == null)
                .filter(activity -> activity.getDueAt() != null
                        && !activity.getDueAt().isBefore(startOfDay)
                        && activity.getDueAt().isBefore(endOfDay))
                .count();

        List<RecentActivityDto> recent = activities.stream()
                .sorted(Comparator.comparing(Activity::getCreatedAt,
                        Comparator.nullsLast(Comparator.reverseOrder())))
                .limit(5)
                .map(this::toRecent)
                .toList();

        return new DashboardSummary(
                pipelineValue,
                wonThisMonth,
                openDeals,
                dueToday,
                visibleContactCount(),
                visibleCompanyCount(),
                pipeline,
                recent
        );
    }

    private boolean isOpen(DealStage stage) {
        return stage != DealStage.WON && stage != DealStage.LOST;
    }

    @Transactional(readOnly = true)
    public DashboardInsights insights() {
        List<Deal> deals = visibleDeals();
        List<Deal> open = deals.stream().filter(deal -> isOpen(deal.getStage())).toList();

        BigDecimal openPipeline = open.stream()
                .map(Deal::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal weightedPipeline = open.stream()
                .map(this::weighted)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        YearMonth current = YearMonth.now();
        YearMonth min = current;
        YearMonth max = current.plusMonths(2);

        Map<YearMonth, BigDecimal[]> byMonth = new TreeMap<>();
        for (Deal deal : open) {
            if (deal.getExpectedCloseDate() == null) {
                continue;
            }
            YearMonth month = YearMonth.from(deal.getExpectedCloseDate());
            if (month.isBefore(current)) {
                month = current;
            }
            if (month.isAfter(current.plusMonths(11))) {
                continue;
            }
            BigDecimal[] totals = byMonth.computeIfAbsent(month,
                    key -> new BigDecimal[]{BigDecimal.ZERO, BigDecimal.ZERO});
            totals[0] = totals[0].add(deal.getAmount());
            totals[1] = totals[1].add(weighted(deal));
            if (month.isBefore(min)) {
                min = month;
            }
            if (month.isAfter(max)) {
                max = month;
            }
        }

        DateTimeFormatter monthLabel = DateTimeFormatter.ofPattern("MMM", Locale.US);
        List<InsightsPointDto> series = new ArrayList<>();
        for (YearMonth month = min; !month.isAfter(max); month = month.plusMonths(1)) {
            BigDecimal[] totals = byMonth.getOrDefault(month,
                    new BigDecimal[]{BigDecimal.ZERO, BigDecimal.ZERO});
            series.add(new InsightsPointDto(month.toString(), month.format(monthLabel), totals[0], totals[1]));
        }

        Instant monthStart = LocalDate.now().withDayOfMonth(1).atStartOfDay(ZoneOffset.UTC).toInstant();
        BigDecimal wonThisMonth = deals.stream()
                .filter(deal -> deal.getStage() == DealStage.WON)
                .filter(deal -> deal.getClosedAt() != null && !deal.getClosedAt().isBefore(monthStart))
                .map(Deal::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        List<Activity> activities = visibleActivities();
        LocalDateTime startOfDay = LocalDate.now().atStartOfDay();
        LocalDateTime endOfDay = startOfDay.plusDays(1);
        long dueToday = activities.stream()
                .filter(activity -> activity.getCompletedAt() == null)
                .filter(activity -> activity.getDueAt() != null
                        && !activity.getDueAt().isBefore(startOfDay)
                        && activity.getDueAt().isBefore(endOfDay))
                .count();

        long forecastDeals = open.stream()
                .filter(deal -> deal.getExpectedCloseDate() != null)
                .count();

        return new DashboardInsights(
                min.toString(),
                max.toString(),
                openPipeline,
                weightedPipeline,
                wonThisMonth,
                open.size(),
                dueToday,
                forecastDeals,
                series
        );
    }

    private BigDecimal weighted(Deal deal) {
        int probability = deal.getProbability() == null ? 0 : Math.max(0, Math.min(100, deal.getProbability()));
        return deal.getAmount()
                .multiply(BigDecimal.valueOf(probability))
                .divide(BigDecimal.valueOf(100));
    }

    private RecentActivityDto toRecent(Activity activity) {
        return new RecentActivityDto(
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
