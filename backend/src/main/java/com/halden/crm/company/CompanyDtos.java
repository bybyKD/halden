package com.halden.crm.company;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.Instant;

record CompanyDto(
        Long id,
        String name,
        String domain,
        String industry,
        String size,
        String phone,
        String website,
        String notes,
        Long ownerId,
        String ownerName,
        long contactCount,
        BigDecimal openDealValue,
        Instant createdAt,
        Instant updatedAt
) {
}

record CompanyInput(
        @NotBlank(message = "Company name is required") String name,
        String domain,
        String industry,
        String size,
        String phone,
        String website,
        String notes
) {
}

record OwnerUpdate(@NotNull Long ownerId) {
}
