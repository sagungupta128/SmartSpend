package com.smartspend.dto.request;

import com.smartspend.entity.Currency;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ProfileUpdateRequest(
    @NotBlank(message = "Full name is required")
    @Size(min = 2, max = 100, message = "Full name must be between 2 and 100 characters")
    String fullName,

    Currency currency,

    @Pattern(regexp = "light|dark", message = "Theme preference must be 'light' or 'dark'")
    String themePreference
) {}
