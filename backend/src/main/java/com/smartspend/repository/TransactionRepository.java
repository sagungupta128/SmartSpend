package com.smartspend.repository;

import com.smartspend.entity.Transaction;
import com.smartspend.entity.TransactionType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface TransactionRepository
    extends JpaRepository<Transaction, Long>, JpaSpecificationExecutor<Transaction> {

    Page<Transaction> findByUserIdOrderByDateDescIdDesc(Long userId, Pageable pageable);

    List<Transaction> findTop5ByUserIdOrderByDateDescIdDesc(Long userId);

    Optional<Transaction> findByIdAndUserId(Long id, Long userId);

    List<Transaction> findByUserIdAndDateBetweenOrderByDateDesc(
        Long userId,
        LocalDate startDate,
        LocalDate endDate
    );

    List<Transaction> findByUserIdAndTypeAndDateBetween(
        Long userId,
        TransactionType type,
        LocalDate startDate,
        LocalDate endDate
    );

    List<Transaction> findByUserIdAndCategoryOrderByDateDesc(Long userId, String category);

    @Query("""
        SELECT COALESCE(SUM(t.amount), 0)
        FROM Transaction t
        WHERE t.user.id = :userId
          AND t.type = :type
          AND t.date BETWEEN :startDate AND :endDate
    """)
    BigDecimal sumAmountByUserAndTypeAndDateBetween(
        @Param("userId") Long userId,
        @Param("type") TransactionType type,
        @Param("startDate") LocalDate startDate,
        @Param("endDate") LocalDate endDate
    );

    @Query("""
        SELECT t.category, COALESCE(SUM(t.amount), 0)
        FROM Transaction t
        WHERE t.user.id = :userId
          AND t.type = :type
          AND t.date BETWEEN :startDate AND :endDate
        GROUP BY t.category
        ORDER BY SUM(t.amount) DESC
    """)
    List<Object[]> sumAmountGroupedByCategory(
        @Param("userId") Long userId,
        @Param("type") TransactionType type,
        @Param("startDate") LocalDate startDate,
        @Param("endDate") LocalDate endDate
    );

    @Query("""
        SELECT FUNCTION('YEAR', t.date), COALESCE(SUM(t.amount), 0)
        FROM Transaction t
        WHERE t.user.id = :userId
          AND t.type = :type
        GROUP BY FUNCTION('YEAR', t.date)
        ORDER BY FUNCTION('YEAR', t.date) ASC
    """)
    List<Object[]> sumAmountGroupedByYear(
        @Param("userId") Long userId,
        @Param("type") TransactionType type
    );
}
