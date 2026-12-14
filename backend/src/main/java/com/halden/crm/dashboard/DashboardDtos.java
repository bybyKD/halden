package com.halden.crm.dashboard;

import com.halden.crm.activity.ActivityType;
import com.halden.crm.deal.DealStage;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.List;

record PipelineStageDto(DealStage stage, long count, BigDecimal value) {
}

record RecentActivityDto(
        Long id,
        ActivityType type,
        String subject,
        String description,
        LocalDateTime dueAt,
        Instant completedAt,
        Long contactId,
        String contactName,
        Long dealId,
        String dealTitle,
        Long companyId,
        String companyName,
        Long ownerId,
        String ownerName,
        Instant createdAt,
        Instant updatedAt
) {
}

record DashboardSummary(
        BigDecimal pipelineValue,
        BigDecimal wonThisMonth,
        long openDeals,
        long activitiesDueToday,
        long totalContacts,
        long totalCompanies,
        List<PipelineStageDto> pipeline,
        List<RecentActivityDto> recentActivities
) {
}

record InsightsPointDto(
        String month,
        String label,
        BigDecimal committed,
        BigDecimal weighted
) {
}

record DashboardInsights(
        String startMonth,
        String endMonth,
        BigDecimal openPipeline,
        BigDecimal weightedPipeline,
        BigDecimal wonThisMonth,
        long openDeals,
        long activitiesDueToday,
        long forecastDeals,
        List<InsightsPointDto> series
) {
}
