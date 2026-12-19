package com.smartspend;

import com.smartspend.entity.*;
import com.smartspend.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.time.LocalDate;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("local")
@Transactional
class Phase5RestApiTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private BudgetRepository budgetRepository;

    @Autowired
    private SavingsGoalRepository savingsGoalRepository;

    @Autowired
    private ObjectMapper objectMapper;

    @BeforeEach
    void ensureUsersExist() {
        createIfMissing("alice@example.com", "Alice Test");
        createIfMissing("bob@example.com", "Bob Test");
    }

    private void createIfMissing(String email, String name) {
        if (!userRepository.existsByEmail(email)) {
            User u = new User();
            u.setFullName(name);
            u.setEmail(email);
            u.setPasswordHash("$2a$12$examplehashedpasswordvalue1234567890123456");
            userRepository.saveAndFlush(u);
        }
    }

    @Test
    @WithMockUser(username = "alice@example.com")
    void transactionCrudFilteringAndValidationWork() throws Exception {
        LocalDate today = LocalDate.now();
        String createBody = """
            {
              "title": "Fresh Mart Groceries",
              "amount": 1800.50,
              "category": "Groceries",
              "type": "EXPENSE",
              "transactionDate": "%s",
              "description": "Weekly veggies"
            }
            """.formatted(today);

        MvcResult created = mockMvc.perform(post("/api/transactions")
                .contentType(MediaType.APPLICATION_JSON)
                .content(createBody))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.title").value("Fresh Mart Groceries"))
            .andExpect(jsonPath("$.amount").value(1800.50))
            .andReturn();

        Long txId = objectMapper.readTree(created.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(get("/api/transactions")
                .param("search", "Fresh")
                .param("category", "Groceries")
                .param("type", "EXPENSE"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.totalElements").value(1))
            .andExpect(jsonPath("$.content[0].id").value(txId));

        String updateBody = """
            {
              "title": "Fresh Mart Updated",
              "amount": 2000.00,
              "category": "Groceries",
              "type": "EXPENSE",
              "transactionDate": "%s",
              "description": "Updated note"
            }
            """.formatted(today);

        mockMvc.perform(put("/api/transactions/{id}", txId)
                .contentType(MediaType.APPLICATION_JSON)
                .content(updateBody))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.title").value("Fresh Mart Updated"))
            .andExpect(jsonPath("$.amount").value(2000.0));

        String invalidBody = """
            {
              "title": "",
              "amount": -50,
              "category": "Groceries",
              "type": "EXPENSE",
              "transactionDate": "%s"
            }
            """.formatted(today);

        mockMvc.perform(post("/api/transactions")
                .contentType(MediaType.APPLICATION_JSON)
                .content(invalidBody))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.error").value("Validation Error"));

        mockMvc.perform(delete("/api/transactions/{id}", txId))
            .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/transactions/{id}", txId))
            .andExpect(status().isNotFound());
    }

    @Test
    @WithMockUser(username = "alice@example.com")
    void budgetsDashboardAnalyticsAndSavingsGoalsIntegrateCorrectly() throws Exception {
        LocalDate now = LocalDate.now();
        int month = now.getMonthValue();
        int year = now.getYear();

        mockMvc.perform(post("/api/transactions")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"title":"Salary","amount":50000,"category":"Salary","type":"INCOME","transactionDate":"%s"}
                    """.formatted(now)))
            .andExpect(status().isCreated());

        mockMvc.perform(post("/api/transactions")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"title":"Dining Out","amount":4500,"category":"Food & Dining","type":"EXPENSE","transactionDate":"%s"}
                    """.formatted(now)))
            .andExpect(status().isCreated());

        mockMvc.perform(post("/api/transactions")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"title":"Metro Pass","amount":1500,"category":"Transportation","type":"EXPENSE","transactionDate":"%s"}
                    """.formatted(now)))
            .andExpect(status().isCreated());

        MvcResult budgetRes = mockMvc.perform(post("/api/budgets")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"category":"Food & Dining","limitAmount":5000,"month":%d,"year":%d}
                    """.formatted(month, year)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.spentAmount").value(4500.0))
            .andExpect(jsonPath("$.remainingAmount").value(500.0))
            .andExpect(jsonPath("$.percentageUsed").value(90.0))
            .andExpect(jsonPath("$.alertStatus").value("WARNING_80"))
            .andReturn();

        Long budgetId = objectMapper.readTree(budgetRes.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(post("/api/budgets")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"category":"Food & Dining","limitAmount":6000,"month":%d,"year":%d}
                    """.formatted(month, year)))
            .andExpect(status().isConflict());

        MvcResult goalRes = mockMvc.perform(post("/api/savings-goals")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"title":"Emergency Fund","targetAmount":10000,"savedAmount":4000}
                    """))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.progressPercentage").value(40.0))
            .andReturn();

        Long goalId = objectMapper.readTree(goalRes.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(post("/api/savings-goals/{id}/add-savings", goalId)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"amount":2500}
                    """))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.savedAmount").value(6500.0))
            .andExpect(jsonPath("$.remainingAmount").value(3500.0))
            .andExpect(jsonPath("$.progressPercentage").value(65.0));

        mockMvc.perform(post("/api/savings-goals/{id}/add-savings", goalId)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"amount":5000}
                    """))
            .andExpect(status().isBadRequest());

        mockMvc.perform(get("/api/dashboard/summary")
                .param("month", String.valueOf(month))
                .param("year", String.valueOf(year)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.totalIncome").value(50000.0))
            .andExpect(jsonPath("$.totalExpenses").value(6000.0))
            .andExpect(jsonPath("$.remainingBalance").value(44000.0))
            .andExpect(jsonPath("$.totalSavings").value(6500.0))
            .andExpect(jsonPath("$.savingsRate").value(88.0))
            .andExpect(jsonPath("$.budgetOverview[0].id").value(budgetId))
            .andExpect(jsonPath("$.savingsProgress[0].id").value(goalId));

        mockMvc.perform(get("/api/analytics/weekly"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(7));

        mockMvc.perform(get("/api/analytics/monthly").param("year", String.valueOf(year)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(12));

        mockMvc.perform(get("/api/analytics/yearly"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].expense").value(6000.0));

        mockMvc.perform(get("/api/analytics/category-breakdown"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].category").value("Food & Dining"));

        mockMvc.perform(get("/api/analytics/insights")
                .param("month", String.valueOf(month))
                .param("year", String.valueOf(year)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.highestSpendingCategory.category").value("Food & Dining"))
            .andExpect(jsonPath("$.netSavings").value(44000.0));
    }

    @Test
    @WithMockUser(username = "bob@example.com")
    void userIsolationBlocksCrossUserAccess() throws Exception {
        User alice = userRepository.findByEmail("alice@example.com").orElseThrow();

        Transaction aliceTx = new Transaction();
        aliceTx.setUser(alice);
        aliceTx.setTitle("Alice Private Expense");
        aliceTx.setAmount(new BigDecimal("500.00"));
        aliceTx.setCategory("Shopping");
        aliceTx.setType(TransactionType.EXPENSE);
        aliceTx.setDate(LocalDate.now());
        aliceTx = transactionRepository.saveAndFlush(aliceTx);

        Budget aliceBudget = new Budget();
        aliceBudget.setUser(alice);
        aliceBudget.setCategory("Shopping");
        aliceBudget.setMonthlyLimit(new BigDecimal("3000.00"));
        aliceBudget.setMonth(12);
        aliceBudget.setYear(2026);
        aliceBudget = budgetRepository.saveAndFlush(aliceBudget);

        SavingsGoal aliceGoal = new SavingsGoal();
        aliceGoal.setUser(alice);
        aliceGoal.setGoalName("Alice Secret Trip");
        aliceGoal.setTargetAmount(new BigDecimal("20000.00"));
        aliceGoal.setSavedAmount(new BigDecimal("2000.00"));
        aliceGoal = savingsGoalRepository.saveAndFlush(aliceGoal);

        // Bob sees empty lists and gets 404 on Alice's IDs
        mockMvc.perform(get("/api/transactions"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.totalElements").value(0));

        mockMvc.perform(get("/api/transactions/{id}", aliceTx.getId()))
            .andExpect(status().isNotFound());

        mockMvc.perform(delete("/api/transactions/{id}", aliceTx.getId()))
            .andExpect(status().isNotFound());

        mockMvc.perform(delete("/api/budgets/{id}", aliceBudget.getId()))
            .andExpect(status().isNotFound());

        mockMvc.perform(post("/api/savings-goals/{id}/add-savings", aliceGoal.getId())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"amount":100}
                    """))
            .andExpect(status().isNotFound());
    }
}
