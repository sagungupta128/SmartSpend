package com.smartspend.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(
    name = "savings_goals",
    indexes = {
        @Index(name = "idx_goals_user", columnList = "user_id")
    }
)
public class SavingsGoal {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Goal name is required")
    @Size(max = 100, message = "Goal name cannot exceed 100 characters")
    @Column(name = "goal_name", nullable = false, length = 100)
    private String goalName;

    @NotNull(message = "Target amount is required")
    @DecimalMin(value = "0.01", message = "Target amount must be positive")
    @Column(name = "target_amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal targetAmount;

    @NotNull(message = "Saved amount is required")
    @DecimalMin(value = "0.00", message = "Saved amount cannot be negative")
    @Column(name = "saved_amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal savedAmount = BigDecimal.ZERO;

    @Column(name = "target_date")
    private LocalDate targetDate;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    @JsonIgnoreProperties({"transactions", "budgets", "savingsGoals", "passwordHash", "hibernateLazyInitializer", "handler"})
    private User user;

    @AssertTrue(message = "Saved amount cannot exceed target amount")
    public boolean isSavedAmountWithinTarget() {
        if (savedAmount == null || targetAmount == null) {
            return true;
        }
        return savedAmount.compareTo(targetAmount) <= 0;
    }

    @PrePersist
    protected void onCreate() {
        if (this.savedAmount == null) {
            this.savedAmount = BigDecimal.ZERO;
        }
        validateSavedAgainstTarget();
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        validateSavedAgainstTarget();
        this.updatedAt = Instant.now();
    }

    private void validateSavedAgainstTarget() {
        if (savedAmount != null && targetAmount != null && savedAmount.compareTo(targetAmount) > 0) {
            throw new IllegalArgumentException("Saved amount cannot exceed target amount");
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getGoalName() {
        return goalName;
    }

    public void setGoalName(String goalName) {
        this.goalName = goalName;
    }

    public BigDecimal getTargetAmount() {
        return targetAmount;
    }

    public void setTargetAmount(BigDecimal targetAmount) {
        this.targetAmount = targetAmount;
    }

    public BigDecimal getSavedAmount() {
        return savedAmount;
    }

    public void setSavedAmount(BigDecimal savedAmount) {
        this.savedAmount = savedAmount;
    }

    public LocalDate getTargetDate() {
        return targetDate;
    }

    public void setTargetDate(LocalDate targetDate) {
        this.targetDate = targetDate;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }
}
