package com.smartspend.service;

import com.smartspend.dto.request.AddSavingsRequest;
import com.smartspend.dto.request.SavingsGoalRequest;
import com.smartspend.dto.response.SavingsGoalResponse;
import com.smartspend.entity.SavingsGoal;
import com.smartspend.entity.User;
import com.smartspend.exception.BadRequestException;
import com.smartspend.exception.ResourceNotFoundException;
import com.smartspend.repository.SavingsGoalRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class SavingsGoalService {

    private final SavingsGoalRepository savingsGoalRepository;
    private final UserService userService;

    public SavingsGoalService(SavingsGoalRepository savingsGoalRepository, UserService userService) {
        this.savingsGoalRepository = savingsGoalRepository;
        this.userService = userService;
    }

    @Transactional(readOnly = true)
    public List<SavingsGoalResponse> listGoals() {
        User user = userService.getCurrentUser();
        return listGoalsForUser(user.getId());
    }

    @Transactional(readOnly = true)
    public List<SavingsGoalResponse> listGoalsForUser(Long userId) {
        return savingsGoalRepository.findByUserIdOrderByCreatedAtDesc(userId)
            .stream()
            .map(SavingsGoalResponse::from)
            .toList();
    }

    @Transactional
    public SavingsGoalResponse create(SavingsGoalRequest request) {
        User user = userService.getCurrentUser();
        BigDecimal saved = request.savedAmount() != null ? request.savedAmount() : BigDecimal.ZERO;
        if (saved.compareTo(request.targetAmount()) > 0) {
            throw new BadRequestException("Saved amount cannot exceed target amount");
        }

        SavingsGoal goal = new SavingsGoal();
        goal.setUser(user);
        goal.setGoalName(request.title().trim());
        goal.setTargetAmount(request.targetAmount());
        goal.setSavedAmount(saved);
        goal.setTargetDate(request.targetDate());

        return SavingsGoalResponse.from(savingsGoalRepository.save(goal));
    }

    @Transactional
    public SavingsGoalResponse update(Long id, SavingsGoalRequest request) {
        User user = userService.getCurrentUser();
        SavingsGoal goal = savingsGoalRepository.findByIdAndUserId(id, user.getId())
            .orElseThrow(() -> new ResourceNotFoundException("Savings goal not found"));

        BigDecimal nextSaved = request.savedAmount() != null
            ? request.savedAmount()
            : goal.getSavedAmount();
        if (nextSaved.compareTo(request.targetAmount()) > 0) {
            throw new BadRequestException("Saved amount cannot exceed target amount");
        }

        goal.setGoalName(request.title().trim());
        goal.setTargetAmount(request.targetAmount());
        goal.setSavedAmount(nextSaved);
        goal.setTargetDate(request.targetDate());

        return SavingsGoalResponse.from(savingsGoalRepository.save(goal));
    }

    @Transactional
    public SavingsGoalResponse addSavings(Long id, AddSavingsRequest request) {
        User user = userService.getCurrentUser();
        SavingsGoal goal = savingsGoalRepository.findByIdAndUserId(id, user.getId())
            .orElseThrow(() -> new ResourceNotFoundException("Savings goal not found"));

        BigDecimal nextSaved = goal.getSavedAmount().add(request.amount());
        if (nextSaved.compareTo(goal.getTargetAmount()) > 0) {
            throw new BadRequestException("Contribution would exceed the goal target amount");
        }

        goal.setSavedAmount(nextSaved);
        return SavingsGoalResponse.from(savingsGoalRepository.save(goal));
    }

    @Transactional
    public void delete(Long id) {
        User user = userService.getCurrentUser();
        SavingsGoal goal = savingsGoalRepository.findByIdAndUserId(id, user.getId())
            .orElseThrow(() -> new ResourceNotFoundException("Savings goal not found"));
        savingsGoalRepository.delete(goal);
    }
}
