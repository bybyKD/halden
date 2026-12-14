package com.halden.crm.deal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

record DealDto(
        Long id,
        String title,
        BigDecimal amount,
        String currency,
        DealStage stage,
        Integer probability,
        LocalDate expectedCloseDate,
        Long companyId,
        String companyName,
        Long primaryContactId,
        String primaryContactName,
        Long ownerId,
        String ownerName,
        String notes,
        Instant closedAt,
        Instant createdAt,
        Instant updatedAt
) {
}

record DealInput(
        @NotBlank(message = "Deal title is required") String title,
        @NotNull @DecimalMin(value = "0.0", inclusive = false, message = "Amount must be greater than zero") BigDecimal amount,
        String currency,
        DealStage stage,
        Integer probability,
        LocalDate expectedCloseDate,
        Long companyId,
        Long primaryContactId,
        String notes
) {
}

record StageUpdate(@NotNull DealStage stage) {
}

record OwnerUpdate(@NotNull Long ownerId) {
}
