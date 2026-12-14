package com.halden.crm.activity;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.Instant;
import java.time.LocalDateTime;

record ActivityDto(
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

record ActivityInput(
        @NotNull(message = "Activity type is required") ActivityType type,
        @NotBlank(message = "Subject is required") String subject,
        String description,
        LocalDateTime dueAt,
        Long contactId,
        Long dealId,
        Long companyId
) {
}

record CompleteUpdate(boolean completed) {
}
