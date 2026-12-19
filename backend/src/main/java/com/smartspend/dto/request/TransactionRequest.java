package com.smartspend.dto.request;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.smartspend.entity.TransactionType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

public record TransactionRequest(
    @NotBlank(message = "Transaction title is required")
    @Size(max = 120, message = "Title cannot exceed 120 characters")
    String title,

    @NotNull(message = "Amount is required")
    @DecimalMin(value = "0.01", message = "Amount must be greater than zero")
    BigDecimal amount,

    @NotBlank(message = "Category is required")
    @Size(max = 60, message = "Category cannot exceed 60 characters")
    String category,

    @NotNull(message = "Transaction type is required")
    TransactionType type,

    @NotNull(message = "Transaction date is required")
    @JsonAlias({"date"})
    LocalDate transactionDate,

    @Size(max = 500, message = "Description cannot exceed 500 characters")
    String description
) {}
