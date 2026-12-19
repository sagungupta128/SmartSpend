package com.smartspend.dto.response;

import com.smartspend.entity.Transaction;
import com.smartspend.entity.TransactionType;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

public record TransactionResponse(
    Long id,
    String title,
    BigDecimal amount,
    String category,
    TransactionType type,
    LocalDate transactionDate,
    String description,
    Instant createdAt
) {
    public static TransactionResponse from(Transaction tx) {
        return new TransactionResponse(
            tx.getId(),
            tx.getTitle(),
            tx.getAmount(),
            tx.getCategory(),
            tx.getType(),
            tx.getDate(),
            tx.getDescription(),
            tx.getCreatedAt()
        );
    }
}
