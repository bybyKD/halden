package com.halden.crm.contact;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.Instant;

record ContactDto(
        Long id,
        String firstName,
        String lastName,
        String email,
        String phone,
        String title,
        Long companyId,
        String companyName,
        Long ownerId,
        String ownerName,
        ContactStatus status,
        String notes,
        Instant createdAt,
        Instant updatedAt
) {
}

record ContactInput(
        @NotBlank(message = "First name is required") String firstName,
        @NotBlank(message = "Last name is required") String lastName,
        String email,
        String phone,
        String title,
        Long companyId,
        ContactStatus status,
        String notes
) {
}

record OwnerUpdate(@NotNull Long ownerId) {
}
