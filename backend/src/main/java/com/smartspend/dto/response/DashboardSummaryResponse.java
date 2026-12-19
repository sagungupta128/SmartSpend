package com.smartspend.dto.response;

import java.math.BigDecimal;
import java.util.List;

public record DashboardSummaryResponse(
    BigDecimal totalIncome,
    BigDecimal totalExpenses,
    BigDecimal remainingBalance,
    BigDecimal totalSavings,
    double savingsRate,
    Double incomeChangePercent,
    Double expenseChangePercent,
    CategoryBreakdownResponse highestSpendingCategory,
    List<String> unusualSpendingCategories,
    double overallBudgetUtilizationPercent,
    List<String> insights,
    List<ChartPointResponse> incomeVsExpenseTrend,
    List<ChartPointResponse> monthlySpendingTrend,
    List<CategoryBreakdownResponse> categoryBreakdown,
    List<TransactionResponse> recentTransactions,
    List<BudgetResponse> budgetOverview,
    List<SavingsGoalResponse> savingsProgress
) {}
