package com.smartspend.controller;

import com.smartspend.dto.response.AnalyticsInsightsResponse;
import com.smartspend.dto.response.CategoryBreakdownResponse;
import com.smartspend.dto.response.ChartPointResponse;
import com.smartspend.service.AnalyticsService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    public AnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @GetMapping("/weekly")
    public ResponseEntity<List<ChartPointResponse>> weekly() {
        return ResponseEntity.ok(analyticsService.getWeeklyExpenses());
    }

    @GetMapping("/monthly")
    public ResponseEntity<List<ChartPointResponse>> monthly(
        @RequestParam(required = false) Integer year
    ) {
        return ResponseEntity.ok(analyticsService.getMonthlyAnalysis(year));
    }

    @GetMapping("/yearly")
    public ResponseEntity<List<ChartPointResponse>> yearly() {
        return ResponseEntity.ok(analyticsService.getYearlyExpenses());
    }

    @GetMapping("/category-breakdown")
    public ResponseEntity<List<CategoryBreakdownResponse>> categoryBreakdown(
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate
    ) {
        return ResponseEntity.ok(analyticsService.getCategoryBreakdown(startDate, endDate));
    }

    @GetMapping("/insights")
    public ResponseEntity<AnalyticsInsightsResponse> insights(
        @RequestParam(required = false) Integer month,
        @RequestParam(required = false) Integer year
    ) {
        return ResponseEntity.ok(analyticsService.getInsights(month, year));
    }
}
