package com.smartspend.dto.response;

import java.math.BigDecimal;

public record ChartPointResponse(
    String label,
    BigDecimal amount,
    BigDecimal income,
    BigDecimal expense
) {}
