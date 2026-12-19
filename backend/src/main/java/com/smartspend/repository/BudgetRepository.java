package com.smartspend.repository;

import com.smartspend.entity.Budget;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BudgetRepository extends JpaRepository<Budget, Long> {

    List<Budget> findByUserIdAndMonthAndYearOrderByCategoryAsc(
        Long userId,
        Integer month,
        Integer year
    );

    Optional<Budget> findByIdAndUserId(Long id, Long userId);

    Optional<Budget> findByUserIdAndCategoryAndMonthAndYear(
        Long userId,
        String category,
        Integer month,
        Integer year
    );

    boolean existsByUserIdAndCategoryAndMonthAndYear(
        Long userId,
        String category,
        Integer month,
        Integer year
    );
}
