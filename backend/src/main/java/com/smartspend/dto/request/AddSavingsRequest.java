package com.smartspend.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record AddSavingsRequest(
    @NotNull(message = "Savings amount is required")
    @DecimalMin(value = "0.01", message = "Savings amount must be greater than zero")
    BigDecimal amount
) {}
