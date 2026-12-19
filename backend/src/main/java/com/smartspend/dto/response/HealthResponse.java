package com.smartspend.dto.response;

import java.time.Instant;

public record HealthResponse(
    String status,
    String service,
    int port,
    Instant timestamp
) {}
