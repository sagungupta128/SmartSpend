package com.smartspend.service;

import com.smartspend.dto.response.*;
import com.smartspend.entity.TransactionType;
import com.smartspend.entity.User;
import com.smartspend.repository.TransactionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.*;

@Service
public class DashboardService {

    private final UserService userService;
    private final TransactionRepository transactionRepository;
    private final BudgetService budgetService;
    private final SavingsGoalService savingsGoalService;
    private final AnalyticsService analyticsService;

    public DashboardService(
        UserService userService,
        TransactionRepository transactionRepository,
        BudgetService budgetService,
        SavingsGoalService savingsGoalService,
        AnalyticsService analyticsService
    ) {
        this.userService = userService;
        this.transactionRepository = transactionRepository;
        this.budgetService = budgetService;
        this.savingsGoalService = savingsGoalService;
        this.analyticsService = analyticsService;
    }

    @Transactional(readOnly = true)
    public DashboardSummaryResponse getSummary(Integer month, Integer year) {
        User user = userService.getCurrentUser();
        LocalDate now = LocalDate.now();
        int m = (month != null && month >= 1 && month <= 12) ? month : now.getMonthValue();
        int y = (year != null && year >= 2000 && year <= 2100) ? year : now.getYear();
        YearMonth ym = YearMonth.of(y, m);
        YearMonth prevYm = ym.minusMonths(1);
        LocalDate start = ym.atDay(1);
        LocalDate end = ym.atEndOfMonth();

        BigDecimal totalIncome = transactionRepository.sumAmountByUserAndTypeAndDateBetween(
            user.getId(), TransactionType.INCOME, start, end
        );
        BigDecimal totalExpenses = transactionRepository.sumAmountByUserAndTypeAndDateBetween(
            user.getId(), TransactionType.EXPENSE, start, end
        );
        BigDecimal prevIncome = transactionRepository.sumAmountByUserAndTypeAndDateBetween(
            user.getId(), TransactionType.INCOME, prevYm.atDay(1), prevYm.atEndOfMonth()
        );
        BigDecimal prevExpenses = transactionRepository.sumAmountByUserAndTypeAndDateBetween(
            user.getId(), TransactionType.EXPENSE, prevYm.atDay(1), prevYm.atEndOfMonth()
        );

        BigDecimal remainingBalance = totalIncome.subtract(totalExpenses);

        List<SavingsGoalResponse> goals = savingsGoalService.listGoalsForUser(user.getId());
        BigDecimal totalGoalSavings = goals.stream()
            .map(SavingsGoalResponse::savedAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        double savingsRate = 0.0;
        if (totalIncome.compareTo(BigDecimal.ZERO) > 0) {
            savingsRate = remainingBalance
                .multiply(BigDecimal.valueOf(100))
                .divide(totalIncome, 1, RoundingMode.HALF_UP)
                .doubleValue();
        }

        Double incomeChangePercent = computeMoMChange(totalIncome, prevIncome);
        Double expenseChangePercent = computeMoMChange(totalExpenses, prevExpenses);

        List<ChartPointResponse> trend = analyticsService.getLastSixMonthsTrend(user.getId(), ym);
        List<CategoryBreakdownResponse> categoryBreakdown =
            analyticsService.getCategoryBreakdownForUser(user.getId(), start, end);
        CategoryBreakdownResponse highestCategory =
            categoryBreakdown.isEmpty() ? null : categoryBreakdown.get(0);

        List<String> unusualCategories = findUnusualSpendingCategories(
            user.getId(), ym, categoryBreakdown
        );

        List<TransactionResponse> recentTransactions = transactionRepository
            .findTop5ByUserIdOrderByDateDescIdDesc(user.getId())
            .stream()
            .map(TransactionResponse::from)
            .toList();
        List<BudgetResponse> budgets = budgetService.listBudgetsForUser(user.getId(), m, y);

        double overallBudgetUtil = computeOverallBudgetUtilization(budgets);
        List<String> insights = buildInsights(
            totalIncome,
            totalExpenses,
            prevExpenses,
            expenseChangePercent,
            highestCategory,
            unusualCategories,
            budgets,
            overallBudgetUtil
        );

        return new DashboardSummaryResponse(
            totalIncome,
            totalExpenses,
            remainingBalance,
            totalGoalSavings,
            savingsRate,
            incomeChangePercent,
            expenseChangePercent,
            highestCategory,
            unusualCategories,
            overallBudgetUtil,
            insights,
            trend,
            trend,
            categoryBreakdown,
            recentTransactions,
            budgets,
            goals
        );
    }

    private Double computeMoMChange(BigDecimal current, BigDecimal previous) {
        if (previous == null || previous.compareTo(BigDecimal.ZERO) == 0) {
            return null;
        }
        return current.subtract(previous)
            .multiply(BigDecimal.valueOf(100))
            .divide(previous, 1, RoundingMode.HALF_UP)
            .doubleValue();
    }

    private List<String> findUnusualSpendingCategories(
        Long userId,
        YearMonth ym,
        List<CategoryBreakdownResponse> currentBreakdown
    ) {
        if (currentBreakdown.isEmpty()) {
            return List.of();
        }

        YearMonth threeBack = ym.minusMonths(3);
        YearMonth oneBack = ym.minusMonths(1);
        List<Object[]> trailingRows = transactionRepository.sumAmountGroupedByCategory(
            userId, TransactionType.EXPENSE, threeBack.atDay(1), oneBack.atEndOfMonth()
        );

        Map<String, BigDecimal> trailingAvg = new HashMap<>();
        for (Object[] row : trailingRows) {
            String cat = (String) row[0];
            BigDecimal sum = (BigDecimal) row[1];
            trailingAvg.put(cat, sum.divide(BigDecimal.valueOf(3), 2, RoundingMode.HALF_UP));
        }

        List<String> unusual = new ArrayList<>();
        for (CategoryBreakdownResponse item : currentBreakdown) {
            BigDecimal avg = trailingAvg.get(item.category());
            if (avg != null && avg.compareTo(BigDecimal.ZERO) > 0) {
                BigDecimal threshold = avg.multiply(new BigDecimal("1.25"));
                if (item.totalAmount().compareTo(threshold) >= 0) {
                    unusual.add(item.category());
                }
            }
        }
        return unusual;
    }

    private double computeOverallBudgetUtilization(List<BudgetResponse> budgets) {
        if (budgets.isEmpty()) {
            return 0.0;
        }
        Optional<BudgetResponse> overall = budgets.stream()
            .filter(b -> "OVERALL".equalsIgnoreCase(b.category()))
            .findFirst();
        if (overall.isPresent()) {
            return overall.get().percentageUsed();
        }
        BigDecimal totalLimit = budgets.stream()
            .map(BudgetResponse::limitAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalSpent = budgets.stream()
            .map(BudgetResponse::spentAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        if (totalLimit.compareTo(BigDecimal.ZERO) == 0) {
            return 0.0;
        }
        return totalSpent
            .multiply(BigDecimal.valueOf(100))
            .divide(totalLimit, 1, RoundingMode.HALF_UP)
            .doubleValue();
    }

    private List<String> buildInsights(
        BigDecimal totalIncome,
        BigDecimal totalExpenses,
        BigDecimal prevExpenses,
        Double expenseChangePercent,
        CategoryBreakdownResponse highestCategory,
        List<String> unusualCategories,
        List<BudgetResponse> budgets,
        double overallBudgetUtil
    ) {
        List<String> list = new ArrayList<>();
        if (totalIncome.compareTo(BigDecimal.ZERO) == 0 && totalExpenses.compareTo(BigDecimal.ZERO) == 0) {
            list.add("Add income and expense transactions this month to unlock spending insights.");
            return list;
        }

        if (expenseChangePercent != null && prevExpenses.compareTo(BigDecimal.ZERO) > 0) {
            if (expenseChangePercent > 0) {
                list.add("Spending is up " + expenseChangePercent + "% compared to last month.");
            } else if (expenseChangePercent < 0) {
                list.add("Spending is down " + Math.abs(expenseChangePercent) + "% compared to last month.");
            } else {
                list.add("Spending is unchanged compared to last month.");
            }
        }

        if (highestCategory != null) {
            list.add(
                "Top spending category: " + highestCategory.category()
                    + " (" + highestCategory.percentage() + "% of monthly expenses)."
            );
        }

        if (!unusualCategories.isEmpty()) {
            list.add(
                "Unusually high spending detected in: " + String.join(", ", unusualCategories) + "."
            );
        }

        if (!budgets.isEmpty()) {
            long exceededCount = budgets.stream()
                .filter(b -> "EXCEEDED_100".equals(b.alertStatus()))
                .count();
            long warningCount = budgets.stream()
                .filter(b -> "WARNING_80".equals(b.alertStatus()))
                .count();
            list.add(
                "Overall budget utilization: " + overallBudgetUtil + "% ("
                    + exceededCount + " exceeded, " + warningCount + " nearing limit)."
            );
        }

        return list;
    }
}
