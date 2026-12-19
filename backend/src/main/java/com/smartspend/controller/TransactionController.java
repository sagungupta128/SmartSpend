package com.smartspend.controller;

import com.smartspend.dto.request.TransactionRequest;
import com.smartspend.dto.response.PagedResponse;
import com.smartspend.dto.response.TransactionResponse;
import com.smartspend.entity.TransactionType;
import com.smartspend.service.CsvExportService;
import com.smartspend.service.TransactionService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

@RestController
@RequestMapping("/api/transactions")
public class TransactionController {

    private final TransactionService transactionService;
    private final CsvExportService csvExportService;

    public TransactionController(
        TransactionService transactionService,
        CsvExportService csvExportService
    ) {
        this.transactionService = transactionService;
        this.csvExportService = csvExportService;
    }

    @GetMapping
    public ResponseEntity<PagedResponse<TransactionResponse>> list(
        @RequestParam(required = false) String search,
        @RequestParam(required = false) String category,
        @RequestParam(required = false) TransactionType type,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size
    ) {
        return ResponseEntity.ok(
            transactionService.listTransactions(search, category, type, startDate, endDate, page, size)
        );
    }

    @GetMapping("/export")
    public ResponseEntity<byte[]> exportCsv(
        @RequestParam(required = false) String search,
        @RequestParam(required = false) String category,
        @RequestParam(required = false) TransactionType type,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
        @RequestParam(required = false) Integer month,
        @RequestParam(required = false) Integer year
    ) {
        LocalDate effectiveStart = startDate;
        LocalDate effectiveEnd = endDate;
        String filename = "smartspend-transactions.csv";

        if (effectiveStart == null && effectiveEnd == null && month != null && year != null
            && month >= 1 && month <= 12 && year >= 2000 && year <= 2100) {
            YearMonth ym = YearMonth.of(year, month);
            effectiveStart = ym.atDay(1);
            effectiveEnd = ym.atEndOfMonth();
            filename = String.format("smartspend-report-%04d-%02d.csv", year, month);
        }

        List<TransactionResponse> items = transactionService.listForExport(
            search, category, type, effectiveStart, effectiveEnd
        );
        byte[] csvBytes = csvExportService.toCsv(items).getBytes(StandardCharsets.UTF_8);

        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
            .contentType(new MediaType("text", "csv", StandardCharsets.UTF_8))
            .body(csvBytes);
    }

    @GetMapping("/{id}")
    public ResponseEntity<TransactionResponse> getOne(@PathVariable Long id) {
        return ResponseEntity.ok(transactionService.getById(id));
    }

    @PostMapping
    public ResponseEntity<TransactionResponse> create(@Valid @RequestBody TransactionRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(transactionService.create(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TransactionResponse> update(
        @PathVariable Long id,
        @Valid @RequestBody TransactionRequest request
    ) {
        return ResponseEntity.ok(transactionService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        transactionService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
