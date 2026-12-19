package com.smartspend.dto.response;

import com.smartspend.entity.Budget;

import java.math.BigDecimal;
import java.math.RoundingMode;

public record BudgetResponse(
    Long id,
    String category,
    BigDecimal limitAmount,
    Integer month,
    Integer year,
    BigDecimal spentAmount,
    BigDecimal remainingAmount,
    double percentageUsed,
    String alertStatus
) {
    public static BudgetResponse from(Budget budget, BigDecimal spent) {
        BigDecimal safeSpent = spent != null ? spent : BigDecimal.ZERO;
        BigDecimal limit = budget.getMonthlyLimit();
        BigDecimal remaining = limit.subtract(safeSpent);

        double percentage = 0.0;
        if (limit.compareTo(BigDecimal.ZERO) > 0) {
            percentage = safeSpent
                .multiply(BigDecimal.valueOf(100))
                .divide(limit, 1, RoundingMode.HALF_UP)
                .doubleValue();
        }

        String status = "NORMAL";
        if (percentage >= 100.0) {
            status = "EXCEEDED_100";
        } else if (percentage >= 80.0) {
            status = "WARNING_80";
        }

        return new BudgetResponse(
            budget.getId(),
            budget.getCategory(),
            limit,
            budget.getMonth(),
            budget.getYear(),
            safeSpent.setScale(2, RoundingMode.HALF_UP),
            remaining.setScale(2, RoundingMode.HALF_UP),
            percentage,
            status
        );
    }
}
