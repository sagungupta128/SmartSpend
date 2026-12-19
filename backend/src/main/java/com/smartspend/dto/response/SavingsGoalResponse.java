package com.smartspend.dto.response;

import com.smartspend.entity.SavingsGoal;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

public record SavingsGoalResponse(
    Long id,
    String title,
    String goalName,
    BigDecimal targetAmount,
    BigDecimal savedAmount,
    BigDecimal remainingAmount,
    double progressPercentage,
    boolean completed,
    Long daysRemaining,
    String progressSummary,
    LocalDate targetDate,
    Instant createdAt
) {
    public static SavingsGoalResponse from(SavingsGoal goal) {
        BigDecimal target = goal.getTargetAmount();
        BigDecimal saved = goal.getSavedAmount();
        BigDecimal remaining = target.subtract(saved).max(BigDecimal.ZERO);

        double pct = 0.0;
        if (target.compareTo(BigDecimal.ZERO) > 0) {
            pct = saved
                .multiply(BigDecimal.valueOf(100))
                .divide(target, 1, RoundingMode.HALF_UP)
                .min(BigDecimal.valueOf(100))
                .doubleValue();
        }

        boolean completed = remaining.compareTo(BigDecimal.ZERO) == 0 && target.compareTo(BigDecimal.ZERO) > 0;
        Long daysRemaining = null;
        if (goal.getTargetDate() != null) {
            daysRemaining = ChronoUnit.DAYS.between(LocalDate.now(), goal.getTargetDate());
        }

        String summary;
        if (completed) {
            summary = "Goal achieved!";
        } else if (daysRemaining != null) {
            if (daysRemaining < 0) {
                summary = Math.abs(daysRemaining) + " days past target date";
            } else if (daysRemaining == 0) {
                summary = "Target date is today";
            } else {
                summary = daysRemaining + " days left • " + pct + "% funded";
            }
        } else {
            summary = pct + "% funded";
        }

        return new SavingsGoalResponse(
            goal.getId(),
            goal.getGoalName(),
            goal.getGoalName(),
            target,
            saved,
            remaining,
            pct,
            completed,
            daysRemaining,
            summary,
            goal.getTargetDate(),
            goal.getCreatedAt()
        );
    }
}
