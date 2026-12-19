package com.smartspend.service;

import com.smartspend.dto.response.AnalyticsInsightsResponse;
import com.smartspend.dto.response.CategoryBreakdownResponse;
import com.smartspend.dto.response.ChartPointResponse;
import com.smartspend.entity.Transaction;
import com.smartspend.entity.TransactionType;
import com.smartspend.entity.User;
import com.smartspend.repository.TransactionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.TextStyle;
import java.util.*;

@Service
public class AnalyticsService {

    private final TransactionRepository transactionRepository;
    private final UserService userService;

    public AnalyticsService(TransactionRepository transactionRepository, UserService userService) {
        this.transactionRepository = transactionRepository;
        this.userService = userService;
    }

    @Transactional(readOnly = true)
    public List<ChartPointResponse> getWeeklyExpenses() {
        User user = userService.getCurrentUser();
        LocalDate end = LocalDate.now();
        LocalDate start = end.minusDays(6);

        List<Transaction> txs = transactionRepository.findByUserIdAndTypeAndDateBetween(
            user.getId(), TransactionType.EXPENSE, start, end
        );

        Map<LocalDate, BigDecimal> dailyTotals = new LinkedHashMap<>();
        for (int i = 0; i < 7; i++) {
            dailyTotals.put(start.plusDays(i), BigDecimal.ZERO);
        }
        for (Transaction tx : txs) {
            dailyTotals.computeIfPresent(tx.getDate(), (_k, v) -> v.add(tx.getAmount()));
        }

        return dailyTotals.entrySet().stream()
            .map(e -> {
                String label = e.getKey().getDayOfWeek().getDisplayName(TextStyle.SHORT, Locale.US);
                return new ChartPointResponse(label, e.getValue(), BigDecimal.ZERO, e.getValue());
            })
            .toList();
    }

    @Transactional(readOnly = true)
    public List<ChartPointResponse> getMonthlyAnalysis(Integer year) {
        User user = userService.getCurrentUser();
        int targetYear = (year != null && year >= 2000 && year <= 2100)
            ? year
            : LocalDate.now().getYear();
        LocalDate start = LocalDate.of(targetYear, 1, 1);
        LocalDate end = LocalDate.of(targetYear, 12, 31);

        List<Transaction> txs = transactionRepository.findByUserIdAndDateBetweenOrderByDateDesc(
            user.getId(), start, end
        );

        BigDecimal[] incomeByMonth = new BigDecimal[12];
        BigDecimal[] expenseByMonth = new BigDecimal[12];
        Arrays.fill(incomeByMonth, BigDecimal.ZERO);
        Arrays.fill(expenseByMonth, BigDecimal.ZERO);

        for (Transaction tx : txs) {
            int idx = tx.getDate().getMonthValue() - 1;
            if (tx.getType() == TransactionType.INCOME) {
                incomeByMonth[idx] = incomeByMonth[idx].add(tx.getAmount());
            } else {
                expenseByMonth[idx] = expenseByMonth[idx].add(tx.getAmount());
            }
        }

        List<ChartPointResponse> points = new ArrayList<>(12);
        for (int m = 1; m <= 12; m++) {
            String label = YearMonth.of(targetYear, m)
                .getMonth()
                .getDisplayName(TextStyle.SHORT, Locale.US);
            points.add(new ChartPointResponse(
                label, expenseByMonth[m - 1], incomeByMonth[m - 1], expenseByMonth[m - 1]
            ));
        }
        return points;
    }

    @Transactional(readOnly = true)
    public List<ChartPointResponse> getYearlyExpenses() {
        User user = userService.getCurrentUser();
        List<Object[]> rows = transactionRepository.sumAmountGroupedByYear(
            user.getId(), TransactionType.EXPENSE
        );
        return rows.stream()
            .map(row -> {
                String yr = String.valueOf(((Number) row[0]).intValue());
                BigDecimal amt = (BigDecimal) row[1];
                return new ChartPointResponse(yr, amt, BigDecimal.ZERO, amt);
            })
            .toList();
    }

    @Transactional(readOnly = true)
    public List<CategoryBreakdownResponse> getCategoryBreakdown(
        LocalDate startDate,
        LocalDate endDate
    ) {
        User user = userService.getCurrentUser();
        LocalDate now = LocalDate.now();
        LocalDate start = startDate != null ? startDate : now.withDayOfMonth(1);
        LocalDate end = endDate != null ? endDate : now.withDayOfMonth(now.lengthOfMonth());
        return getCategoryBreakdownForUser(user.getId(), start, end);
    }

    @Transactional(readOnly = true)
    public List<CategoryBreakdownResponse> getCategoryBreakdownForUser(
        Long userId,
        LocalDate start,
        LocalDate end
    ) {
        List<Object[]> rows = transactionRepository.sumAmountGroupedByCategory(
            userId, TransactionType.EXPENSE, start, end
        );

        BigDecimal total = BigDecimal.ZERO;
        for (Object[] row : rows) {
            total = total.add((BigDecimal) row[1]);
        }

        final BigDecimal grandTotal = total;
        return rows.stream()
            .map(row -> {
                String category = (String) row[0];
                BigDecimal amount = (BigDecimal) row[1];
                double pct = 0.0;
                if (grandTotal.compareTo(BigDecimal.ZERO) > 0) {
                    pct = amount
                        .multiply(BigDecimal.valueOf(100))
                        .divide(grandTotal, 1, RoundingMode.HALF_UP)
                        .doubleValue();
                }
                return new CategoryBreakdownResponse(category, amount, pct);
            })
            .toList();
    }

    @Transactional(readOnly = true)
    public AnalyticsInsightsResponse getInsights(Integer month, Integer year) {
        User user = userService.getCurrentUser();
        LocalDate now = LocalDate.now();
        int m = (month != null && month >= 1 && month <= 12) ? month : now.getMonthValue();
        int y = (year != null && year >= 2000 && year <= 2100) ? year : now.getYear();
        YearMonth ym = YearMonth.of(y, m);
        LocalDate start = ym.atDay(1);
        LocalDate end = ym.atEndOfMonth();

        BigDecimal totalIncome = transactionRepository.sumAmountByUserAndTypeAndDateBetween(
            user.getId(), TransactionType.INCOME, start, end
        );
        BigDecimal totalExpenses = transactionRepository.sumAmountByUserAndTypeAndDateBetween(
            user.getId(), TransactionType.EXPENSE, start, end
        );
        BigDecimal netSavings = totalIncome.subtract(totalExpenses);

        List<CategoryBreakdownResponse> breakdown = getCategoryBreakdownForUser(user.getId(), start, end);
        CategoryBreakdownResponse highest = breakdown.isEmpty() ? null : breakdown.get(0);

        String note = totalIncome.compareTo(BigDecimal.ZERO) == 0 && totalExpenses.compareTo(BigDecimal.ZERO) == 0
            ? "No transactions recorded for this period."
            : netSavings.compareTo(BigDecimal.ZERO) >= 0
                ? "Positive cashflow for " + ym.getMonth().getDisplayName(TextStyle.FULL, Locale.US) + "."
                : "Expenses exceeded income this month.";

        return new AnalyticsInsightsResponse(highest, totalIncome, totalExpenses, netSavings, note);
    }

    @Transactional(readOnly = true)
    public List<ChartPointResponse> getLastSixMonthsTrend(Long userId, YearMonth referenceMonth) {
        YearMonth startYm = referenceMonth.minusMonths(5);
        LocalDate start = startYm.atDay(1);
        LocalDate end = referenceMonth.atEndOfMonth();

        List<Transaction> txs = transactionRepository.findByUserIdAndDateBetweenOrderByDateDesc(
            userId, start, end
        );

        Map<YearMonth, BigDecimal> incomeMap = new LinkedHashMap<>();
        Map<YearMonth, BigDecimal> expenseMap = new LinkedHashMap<>();
        for (int i = 0; i < 6; i++) {
            YearMonth ym = startYm.plusMonths(i);
            incomeMap.put(ym, BigDecimal.ZERO);
            expenseMap.put(ym, BigDecimal.ZERO);
        }

        for (Transaction tx : txs) {
            YearMonth ym = YearMonth.from(tx.getDate());
            if (tx.getType() == TransactionType.INCOME) {
                incomeMap.computeIfPresent(ym, (_k, v) -> v.add(tx.getAmount()));
            } else {
                expenseMap.computeIfPresent(ym, (_k, v) -> v.add(tx.getAmount()));
            }
        }

        List<ChartPointResponse> trend = new ArrayList<>(6);
        for (YearMonth ym : incomeMap.keySet()) {
            String label = ym.getMonth().getDisplayName(TextStyle.SHORT, Locale.US)
                + " '" + String.valueOf(ym.getYear()).substring(2);
            BigDecimal inc = incomeMap.get(ym);
            BigDecimal exp = expenseMap.get(ym);
            trend.add(new ChartPointResponse(label, exp, inc, exp));
        }
        return trend;
    }
}
