package com.smartspend.dto.response;

import java.math.BigDecimal;

public record CategoryBreakdownResponse(
    String category,
    BigDecimal totalAmount,
    double percentage
) {}
