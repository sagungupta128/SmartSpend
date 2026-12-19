package com.smartspend;

import com.smartspend.entity.*;
import com.smartspend.repository.*;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("local")
@Transactional
class Phase4EntitiesRepositoryTest {

    private static Validator validator;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private BudgetRepository budgetRepository;

    @Autowired
    private SavingsGoalRepository savingsGoalRepository;

    @Autowired
    private ObjectMapper objectMapper;

    @BeforeAll
    static void setupValidator() {
        validator = Validation.buildDefaultValidatorFactory().getValidator();
    }

    private User createSavedUser(String email) {
        User user = new User();
        user.setFullName("Phase4 Test User");
        user.setEmail(email);
        user.setPasswordHash("$2a$12$examplehashedpasswordvalue1234567890123456");
        return userRepository.saveAndFlush(user);
    }

    @Test
    void persistsEntitiesWithUserRelationshipsAndQueries() throws Exception {
        User user = createSavedUser("phase4@example.com");

        Transaction tx = new Transaction();
        tx.setTitle("Grocery Market");
        tx.setAmount(new BigDecimal("1250.50"));
        tx.setCategory("Groceries");
        tx.setType(TransactionType.EXPENSE);
        tx.setDate(LocalDate.of(2026, 12, 10));
        tx.setDescription("Weekly essentials");
        tx.setUser(user);
        Transaction savedTx = transactionRepository.saveAndFlush(tx);

        Budget budget = new Budget();
        budget.setCategory("Groceries");
        budget.setMonthlyLimit(new BigDecimal("5000.00"));
        budget.setMonth(12);
        budget.setYear(2026);
        budget.setUser(user);
        budgetRepository.saveAndFlush(budget);

        SavingsGoal goal = new SavingsGoal();
        goal.setGoalName("Emergency Fund");
        goal.setTargetAmount(new BigDecimal("50000.00"));
        goal.setSavedAmount(new BigDecimal("15000.00"));
        goal.setTargetDate(LocalDate.of(2027, 6, 1));
        goal.setUser(user);
        SavingsGoal savedGoal = savingsGoalRepository.saveAndFlush(goal);

        // Verify repository queries
        BigDecimal expenseSum = transactionRepository.sumAmountByUserAndTypeAndDateBetween(
            user.getId(),
            TransactionType.EXPENSE,
            LocalDate.of(2026, 12, 1),
            LocalDate.of(2026, 12, 31)
        );
        assertEquals(0, new BigDecimal("1250.50").compareTo(expenseSum));

        List<Budget> budgets = budgetRepository.findByUserIdAndMonthAndYearOrderByCategoryAsc(
            user.getId(), 12, 2026
        );
        assertEquals(1, budgets.size());

        List<SavingsGoal> goals = savingsGoalRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
        assertEquals(1, goals.size());
        assertNotNull(goals.get(0).getCreatedAt());

        // Verify circular JSON serialization does not occur and passwordHash is hidden
        String txJson = objectMapper.writeValueAsString(savedTx);
        assertFalse(txJson.contains("passwordHash"));
        String goalJson = objectMapper.writeValueAsString(savedGoal);
        assertFalse(goalJson.contains("passwordHash"));
    }

    @Test
    void enforcesUniqueEmailConstraint() {
        createSavedUser("duplicate@example.com");
        assertThrows(DataIntegrityViolationException.class, () -> createSavedUser("duplicate@example.com"));
    }

    @Test
    void validatesPositiveAmountsRequiredFieldsAndSavingsTargetBound() {
        User user = createSavedUser("validator@example.com");

        Transaction invalidTx = new Transaction();
        invalidTx.setTitle("");
        invalidTx.setAmount(BigDecimal.ZERO);
        invalidTx.setCategory("");
        invalidTx.setType(TransactionType.EXPENSE);
        invalidTx.setDate(LocalDate.now());
        invalidTx.setUser(user);
        Set<ConstraintViolation<Transaction>> txViolations = validator.validate(invalidTx);
        assertFalse(txViolations.isEmpty());

        Budget invalidBudget = new Budget();
        invalidBudget.setCategory("Food");
        invalidBudget.setMonthlyLimit(new BigDecimal("-10.00"));
        invalidBudget.setMonth(12);
        invalidBudget.setYear(2026);
        invalidBudget.setUser(user);
        Set<ConstraintViolation<Budget>> budgetViolations = validator.validate(invalidBudget);
        assertFalse(budgetViolations.isEmpty());

        SavingsGoal invalidGoal = new SavingsGoal();
        invalidGoal.setGoalName("Laptop");
        invalidGoal.setTargetAmount(new BigDecimal("1000.00"));
        invalidGoal.setSavedAmount(new BigDecimal("1500.00"));
        invalidGoal.setUser(user);
        Set<ConstraintViolation<SavingsGoal>> goalViolations = validator.validate(invalidGoal);
        assertTrue(
            goalViolations.stream()
                .anyMatch(v -> v.getMessage().contains("Saved amount cannot exceed target amount"))
        );
    }
}
