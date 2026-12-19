package com.smartspend.dto.response;

import com.smartspend.entity.Currency;
import com.smartspend.entity.User;

import java.time.Instant;

public record UserResponse(
    Long id,
    String fullName,
    String email,
    Currency currency,
    String themePreference,
    Instant createdAt
) {
    public static UserResponse from(User user) {
        return new UserResponse(
            user.getId(),
            user.getFullName(),
            user.getEmail(),
            user.getCurrency(),
            user.getThemePreference(),
            user.getCreatedAt()
        );
    }
}
