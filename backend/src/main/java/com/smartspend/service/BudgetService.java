package com.smartspend.service;

import com.smartspend.dto.request.BudgetRequest;
import com.smartspend.dto.response.BudgetResponse;
import com.smartspend.entity.Budget;
import com.smartspend.entity.TransactionType;
import com.smartspend.entity.User;
import com.smartspend.exception.BadRequestException;
import com.smartspend.exception.DuplicateResourceException;
import com.smartspend.exception.ResourceNotFoundException;
import com.smartspend.repository.BudgetRepository;
import com.smartspend.repository.TransactionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class BudgetService {

    private final BudgetRepository budgetRepository;
    private final TransactionRepository transactionRepository;
    private final UserService userService;

    public BudgetService(
        BudgetRepository budgetRepository,
        TransactionRepository transactionRepository,
        UserService userService
    ) {
        this.budgetRepository = budgetRepository;
        this.transactionRepository = transactionRepository;
        this.userService = userService;
    }

    @Transactional(readOnly = true)
    public List<BudgetResponse> listBudgets(Integer month, Integer year) {
        User user = userService.getCurrentUser();
        YearMonth ym = resolveYearMonth(month, year);
        return listBudgetsForUser(user.getId(), ym.getMonthValue(), ym.getYear());
    }

    @Transactional(readOnly = true)
    public List<BudgetResponse> listBudgetsForUser(Long userId, int month, int year) {
        YearMonth ym = YearMonth.of(year, month);
        LocalDate start = ym.atDay(1);
        LocalDate end = ym.atEndOfMonth();

        List<Budget> budgets = budgetRepository.findByUserIdAndMonthAndYearOrderByCategoryAsc(
            userId, month, year
        );
        if (budgets.isEmpty()) {
            return List.of();
        }

        List<Object[]> categorySums = transactionRepository.sumAmountGroupedByCategory(
            userId, TransactionType.EXPENSE, start, end
        );

        Map<String, BigDecimal> spentByCategory = new HashMap<>();
        BigDecimal totalMonthSpent = BigDecimal.ZERO;
        for (Object[] row : categorySums) {
            String cat = (String) row[0];
            BigDecimal sum = (BigDecimal) row[1];
            spentByCategory.put(cat, sum);
            totalMonthSpent = totalMonthSpent.add(sum);
        }

        final BigDecimal overallTotal = totalMonthSpent;
        return budgets.stream()
            .map(b -> {
                BigDecimal spent = "OVERALL".equalsIgnoreCase(b.getCategory())
                    ? overallTotal
                    : spentByCategory.getOrDefault(b.getCategory(), BigDecimal.ZERO);
                return BudgetResponse.from(b, spent);
            })
            .toList();
    }

    @Transactional
    public BudgetResponse create(BudgetRequest request) {
        User user = userService.getCurrentUser();
        String category = request.category().trim();

        if (budgetRepository.existsByUserIdAndCategoryAndMonthAndYear(
            user.getId(), category, request.month(), request.year()
        )) {
            throw new DuplicateResourceException(
                "A budget for " + category + " in " + request.month() + "/" + request.year() + " already exists"
            );
        }

        Budget budget = new Budget();
        budget.setUser(user);
        budget.setCategory(category);
        budget.setMonthlyLimit(request.limitAmount());
        budget.setMonth(request.month());
        budget.setYear(request.year());

        Budget saved = budgetRepository.save(budget);
        return enrichSingleBudget(user.getId(), saved);
    }

    @Transactional
    public BudgetResponse update(Long id, BudgetRequest request) {
        User user = userService.getCurrentUser();
        Budget existing = budgetRepository.findByIdAndUserId(id, user.getId())
            .orElseThrow(() -> new ResourceNotFoundException("Budget not found"));

        String nextCategory = request.category().trim();
        budgetRepository
            .findByUserIdAndCategoryAndMonthAndYear(
                user.getId(), nextCategory, request.month(), request.year()
            )
            .filter(other -> !other.getId().equals(id))
            .ifPresent(conflict -> {
                throw new DuplicateResourceException(
                    "Another budget already exists for " + nextCategory + " in this period"
                );
            });

        existing.setCategory(nextCategory);
        existing.setMonthlyLimit(request.limitAmount());
        existing.setMonth(request.month());
        existing.setYear(request.year());

        Budget saved = budgetRepository.save(existing);
        return enrichSingleBudget(user.getId(), saved);
    }

    @Transactional
    public void delete(Long id) {
        User user = userService.getCurrentUser();
        Budget budget = budgetRepository.findByIdAndUserId(id, user.getId())
            .orElseThrow(() -> new ResourceNotFoundException("Budget not found"));
        budgetRepository.delete(budget);
    }

    private BudgetResponse enrichSingleBudget(Long userId, Budget budget) {
        YearMonth ym = YearMonth.of(budget.getYear(), budget.getMonth());
        LocalDate start = ym.atDay(1);
        LocalDate end = ym.atEndOfMonth();

        BigDecimal spent;
        if ("OVERALL".equalsIgnoreCase(budget.getCategory())) {
            spent = transactionRepository.sumAmountByUserAndTypeAndDateBetween(
                userId, TransactionType.EXPENSE, start, end
            );
        } else {
            spent = transactionRepository
                .sumAmountGroupedByCategory(userId, TransactionType.EXPENSE, start, end)
                .stream()
                .filter(row -> budget.getCategory().equals(row[0]))
                .map(row -> (BigDecimal) row[1])
                .findFirst()
                .orElse(BigDecimal.ZERO);
        }
        return BudgetResponse.from(budget, spent);
    }

    private YearMonth resolveYearMonth(Integer month, Integer year) {
        LocalDate now = LocalDate.now();
        if (month != null && (month < 1 || month > 12)) {
            throw new BadRequestException("Month must be between 1 and 12");
        }
        if (year != null && (year < 2000 || year > 2100)) {
            throw new BadRequestException("Year must be between 2000 and 2100");
        }
        int m = month != null ? month : now.getMonthValue();
        int y = year != null ? year : now.getYear();
        return YearMonth.of(y, m);
    }
}
