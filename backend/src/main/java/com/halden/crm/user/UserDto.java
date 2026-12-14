package com.halden.crm.user;

import java.time.Instant;

public record UserDto(
        Long id,
        String email,
        String fullName,
        Role role,
        String avatarUrl,
        Instant createdAt,
        Instant updatedAt
) {
    public static UserDto from(User user) {
        return new UserDto(
                user.getId(),
                user.getEmail(),
                user.getFullName(),
                user.getRole(),
                user.getAvatarUrl(),
                user.getCreatedAt(),
                user.getUpdatedAt()
        );
    }
}
