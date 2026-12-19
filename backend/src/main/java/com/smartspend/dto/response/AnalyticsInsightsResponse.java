package com.smartspend.dto.response;

import java.math.BigDecimal;

public record AnalyticsInsightsResponse(
    CategoryBreakdownResponse highestSpendingCategory,
    BigDecimal totalIncome,
    BigDecimal totalExpenses,
    BigDecimal netSavings,
    String summaryNote
) {}
