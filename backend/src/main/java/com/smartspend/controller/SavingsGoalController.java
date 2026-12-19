package com.smartspend.controller;

import com.smartspend.dto.request.AddSavingsRequest;
import com.smartspend.dto.request.SavingsGoalRequest;
import com.smartspend.dto.response.SavingsGoalResponse;
import com.smartspend.service.SavingsGoalService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/savings-goals")
public class SavingsGoalController {

    private final SavingsGoalService savingsGoalService;

    public SavingsGoalController(SavingsGoalService savingsGoalService) {
        this.savingsGoalService = savingsGoalService;
    }

    @GetMapping
    public ResponseEntity<List<SavingsGoalResponse>> list() {
        return ResponseEntity.ok(savingsGoalService.listGoals());
    }

    @PostMapping
    public ResponseEntity<SavingsGoalResponse> create(@Valid @RequestBody SavingsGoalRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(savingsGoalService.create(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<SavingsGoalResponse> update(
        @PathVariable Long id,
        @Valid @RequestBody SavingsGoalRequest request
    ) {
        return ResponseEntity.ok(savingsGoalService.update(id, request));
    }

    @PostMapping("/{id}/add-savings")
    public ResponseEntity<SavingsGoalResponse> addSavings(
        @PathVariable Long id,
        @Valid @RequestBody AddSavingsRequest request
    ) {
        return ResponseEntity.ok(savingsGoalService.addSavings(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        savingsGoalService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
