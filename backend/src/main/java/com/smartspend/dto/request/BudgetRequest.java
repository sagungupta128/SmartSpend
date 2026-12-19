package com.smartspend.dto.request;

import com.fasterxml.jackson.annotation.JsonAlias;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;

public record BudgetRequest(
    @NotBlank(message = "Category is required")
    @Size(max = 60, message = "Category cannot exceed 60 characters")
    String category,

    @NotNull(message = "Monthly budget limit is required")
    @DecimalMin(value = "0.01", message = "Monthly budget must be positive")
    @JsonAlias({"monthlyLimit"})
    BigDecimal limitAmount,

    @NotNull(message = "Month is required")
    @Min(value = 1, message = "Month must be between 1 and 12")
    @Max(value = 12, message = "Month must be between 1 and 12")
    Integer month,

    @NotNull(message = "Year is required")
    @Min(value = 2000, message = "Year must be 2000 or later")
    @Max(value = 2100, message = "Year must be 2100 or earlier")
    Integer year
) {}
