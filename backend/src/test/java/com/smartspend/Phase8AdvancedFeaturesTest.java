package com.smartspend;

import com.smartspend.entity.*;
import com.smartspend.repository.TransactionRepository;
import com.smartspend.repository.UserRepository;
import com.smartspend.service.PasswordResetDispatcher;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("local")
@Transactional
class Phase8AdvancedFeaturesTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private ObjectMapper objectMapper;

    private String registerAndGetToken(String name, String email) throws Exception {
        MvcResult res = mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"fullName":"%s","email":"%s","password":"Password123"}
                    """.formatted(name, email)))
            .andExpect(status().isCreated())
            .andReturn();
        return objectMapper.readTree(res.getResponse().getContentAsString()).get("token").asString();
    }

    @Test
    void csvExportSupportsFiltersMonthlyReportsEmptyStateAndUserIsolation() throws Exception {
        String tokenA = registerAndGetToken("CSV Alice", "csv_alice@example.com");
        String tokenB = registerAndGetToken("CSV Bob", "csv_bob@example.com");

        LocalDate today = LocalDate.now();
        mockMvc.perform(post("/api/transactions")
                .header("Authorization", "Bearer " + tokenA)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"title":"=CMD_TEST Coffee","amount":250,"category":"Food & Dining","type":"EXPENSE","transactionDate":"%s"}
                    """.formatted(today)))
            .andExpect(status().isCreated());

        mockMvc.perform(post("/api/transactions")
                .header("Authorization", "Bearer " + tokenA)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"title":"Monthly Salary","amount":45000,"category":"Salary","type":"INCOME","transactionDate":"%s"}
                    """.formatted(today)))
            .andExpect(status().isCreated());

        // Filtered CSV export for Alice (EXPENSE only)
        MvcResult csvRes = mockMvc.perform(get("/api/transactions/export")
                .header("Authorization", "Bearer " + tokenA)
                .param("type", "EXPENSE")
                .param("month", String.valueOf(today.getMonthValue()))
                .param("year", String.valueOf(today.getYear())))
            .andExpect(status().isOk())
            .andExpect(header().string("Content-Type", "text/csv;charset=UTF-8"))
            .andExpect(header().string("Content-Disposition",
                org.hamcrest.Matchers.containsString("attachment; filename=")))
            .andReturn();

        String csv = csvRes.getResponse().getContentAsString();
        assertTrue(csv.startsWith("ID,Date,Title,Category,Type,Amount,Description"));
        assertTrue(csv.contains("'=CMD_TEST Coffee")); // formula neutralized
        assertFalse(csv.contains("Monthly Salary"));

        // Invalid date range on export -> 400
        mockMvc.perform(get("/api/transactions/export")
                .header("Authorization", "Bearer " + tokenA)
                .param("startDate", today.toString())
                .param("endDate", today.minusDays(5).toString()))
            .andExpect(status().isBadRequest());

        // Invalid month on budgets -> 400
        mockMvc.perform(get("/api/budgets")
                .header("Authorization", "Bearer " + tokenA)
                .param("month", "13")
                .param("year", "2026"))
            .andExpect(status().isBadRequest());

        // Unsupported HTTP method returns 405, unknown endpoint returns 404 (not 500)
        mockMvc.perform(get("/api/budgets/1")
                .header("Authorization", "Bearer " + tokenA))
            .andExpect(status().isMethodNotAllowed());

        mockMvc.perform(get("/api/nonexistent-endpoint")
                .header("Authorization", "Bearer " + tokenA))
            .andExpect(status().isNotFound());

        // Bob's CSV export is empty (header only) and isolated from Alice
        MvcResult bobCsvRes = mockMvc.perform(get("/api/transactions/export")
                .header("Authorization", "Bearer " + tokenB))
            .andExpect(status().isOk())
            .andReturn();
        String bobCsv = bobCsvRes.getResponse().getContentAsString();
        assertEquals("ID,Date,Title,Category,Type,Amount,Description\r\n", bobCsv);
    }

    @Test
    void forgotPasswordHandlesMissingSmtpSafelyAndDispatcherSendsWhenConfigured() throws Exception {
        registerAndGetToken("Mail User", "mailuser@example.com");

        // In test profile, MAIL_HOST is blank -> safe response, no token leaked
        MvcResult res = mockMvc.perform(post("/api/auth/forgot-password")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"email":"mailuser@example.com"}
                    """))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.message").value(
                org.hamcrest.Matchers.containsString("SMTP is not configured")
            ))
            .andReturn();
        assertFalse(res.getResponse().getContentAsString().contains("tokenHash"));

        // Unit test dispatcher with mocked JavaMailSender
        JavaMailSender mockMailSender = mock(JavaMailSender.class);
        @SuppressWarnings("unchecked")
        ObjectProvider<JavaMailSender> provider = mock(ObjectProvider.class);
        when(provider.getIfAvailable()).thenReturn(mockMailSender);

        PasswordResetDispatcher dispatcher = new PasswordResetDispatcher(provider);
        ReflectionTestUtils.setField(dispatcher, "mailHost", "smtp.example.com");
        ReflectionTestUtils.setField(dispatcher, "mailFrom", "no-reply@smartspend.app");
        ReflectionTestUtils.setField(dispatcher, "frontendUrl", "http://localhost:5173");

        boolean sent = dispatcher.dispatchResetToken("mailuser@example.com", "sample-token-123");
        assertTrue(sent);

        ArgumentCaptor<SimpleMailMessage> msgCaptor = ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(mockMailSender).send(msgCaptor.capture());
        assertEquals("mailuser@example.com", msgCaptor.getValue().getTo()[0]);
        assertTrue(msgCaptor.getValue().getText().contains("sample-token-123"));
    }

    @Test
    void dashboardInsightsBudgetAlertsAndSavingsGoalEnhancementsComputeFromRealData() throws Exception {
        String token = registerAndGetToken("Insights User", "insights@example.com");
        User user = userRepository.findByEmail("insights@example.com").orElseThrow();

        LocalDate today = LocalDate.now();
        LocalDate lastMonth = today.minusMonths(1);

        // Trailing 3 months Food & Dining baseline: 1000/month avg
        for (int i = 1; i <= 3; i++) {
            Transaction past = new Transaction();
            past.setUser(user);
            past.setTitle("Past Dining " + i);
            past.setAmount(new BigDecimal("1000.00"));
            past.setCategory("Food & Dining");
            past.setType(TransactionType.EXPENSE);
            past.setDate(today.minusMonths(i).withDayOfMonth(5));
            transactionRepository.saveAndFlush(past);
        }

        // Current month spike: 3000 in Food & Dining (>25% above 1000 trailing avg) + 10000 Income
        mockMvc.perform(post("/api/transactions")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"title":"Stipend","amount":10000,"category":"Salary","type":"INCOME","transactionDate":"%s"}
                    """.formatted(today)))
            .andExpect(status().isCreated());

        mockMvc.perform(post("/api/transactions")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"title":"Team Dinner","amount":3000,"category":"Food & Dining","type":"EXPENSE","transactionDate":"%s"}
                    """.formatted(today)))
            .andExpect(status().isCreated());

        // Budget at 120% -> EXCEEDED_100
        mockMvc.perform(post("/api/budgets")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"category":"Food & Dining","limitAmount":2500,"month":%d,"year":%d}
                    """.formatted(today.getMonthValue(), today.getYear())))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.alertStatus").value("EXCEEDED_100"));

        // Savings goal completed check
        mockMvc.perform(post("/api/savings-goals")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"title":"Certification","targetAmount":2000,"savedAmount":2000,"targetDate":"%s"}
                    """.formatted(today.plusDays(10))))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.completed").value(true))
            .andExpect(jsonPath("$.progressSummary").value("Goal achieved!"));

        // Dashboard summary checks
        mockMvc.perform(get("/api/dashboard/summary")
                .header("Authorization", "Bearer " + token)
                .param("month", String.valueOf(today.getMonthValue()))
                .param("year", String.valueOf(today.getYear())))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.expenseChangePercent").value(200.0))
            .andExpect(jsonPath("$.highestSpendingCategory.category").value("Food & Dining"))
            .andExpect(jsonPath("$.unusualSpendingCategories[0]").value("Food & Dining"))
            .andExpect(jsonPath("$.overallBudgetUtilizationPercent").value(120.0))
            .andExpect(jsonPath("$.insights.length()").value(org.hamcrest.Matchers.greaterThanOrEqualTo(3)));

        assertNotNull(lastMonth);
    }
}
