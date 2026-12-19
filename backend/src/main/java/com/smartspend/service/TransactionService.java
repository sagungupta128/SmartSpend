package com.smartspend.service;

import com.smartspend.dto.request.TransactionRequest;
import com.smartspend.dto.response.PagedResponse;
import com.smartspend.dto.response.TransactionResponse;
import com.smartspend.entity.Transaction;
import com.smartspend.entity.TransactionType;
import com.smartspend.entity.User;
import com.smartspend.exception.BadRequestException;
import com.smartspend.exception.ResourceNotFoundException;
import com.smartspend.repository.TransactionRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final UserService userService;

    public TransactionService(TransactionRepository transactionRepository, UserService userService) {
        this.transactionRepository = transactionRepository;
        this.userService = userService;
    }

    @Transactional(readOnly = true)
    public PagedResponse<TransactionResponse> listTransactions(
        String search,
        String category,
        TransactionType type,
        LocalDate startDate,
        LocalDate endDate,
        int page,
        int size
    ) {
        User user = userService.getCurrentUser();
        if (startDate != null && endDate != null && startDate.isAfter(endDate)) {
            throw new BadRequestException("Start date cannot be after end date");
        }

        int safePage = Math.max(0, page);
        int safeSize = Math.min(100, Math.max(1, size));
        Pageable pageable = PageRequest.of(
            safePage,
            safeSize,
            Sort.by(Sort.Order.desc("date"), Sort.Order.desc("id"))
        );

        Specification<Transaction> spec = buildSpec(
            user.getId(), search, category, type, startDate, endDate
        );
        return PagedResponse.from(
            transactionRepository.findAll(spec, pageable).map(TransactionResponse::from)
        );
    }

    @Transactional(readOnly = true)
    public List<TransactionResponse> listForExport(
        String search,
        String category,
        TransactionType type,
        LocalDate startDate,
        LocalDate endDate
    ) {
        if (startDate != null && endDate != null && startDate.isAfter(endDate)) {
            throw new BadRequestException("Start date cannot be after end date");
        }
        User user = userService.getCurrentUser();
        Specification<Transaction> spec = buildSpec(
            user.getId(), search, category, type, startDate, endDate
        );
        return transactionRepository
            .findAll(spec, Sort.by(Sort.Order.desc("date"), Sort.Order.desc("id")))
            .stream()
            .map(TransactionResponse::from)
            .toList();
    }

    @Transactional(readOnly = true)
    public TransactionResponse getById(Long id) {
        User user = userService.getCurrentUser();
        Transaction tx = transactionRepository.findByIdAndUserId(id, user.getId())
            .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));
        return TransactionResponse.from(tx);
    }

    @Transactional
    public TransactionResponse create(TransactionRequest request) {
        User user = userService.getCurrentUser();
        Transaction tx = new Transaction();
        tx.setUser(user);
        applyFields(tx, request);
        return TransactionResponse.from(transactionRepository.save(tx));
    }

    @Transactional
    public TransactionResponse update(Long id, TransactionRequest request) {
        User user = userService.getCurrentUser();
        Transaction tx = transactionRepository.findByIdAndUserId(id, user.getId())
            .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));
        applyFields(tx, request);
        return TransactionResponse.from(transactionRepository.save(tx));
    }

    @Transactional
    public void delete(Long id) {
        User user = userService.getCurrentUser();
        Transaction tx = transactionRepository.findByIdAndUserId(id, user.getId())
            .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));
        transactionRepository.delete(tx);
    }

    private void applyFields(Transaction tx, TransactionRequest request) {
        tx.setTitle(request.title().trim());
        tx.setAmount(request.amount());
        tx.setCategory(request.category().trim());
        tx.setType(request.type());
        tx.setDate(request.transactionDate());
        tx.setDescription(request.description() != null ? request.description().trim() : null);
    }

    private Specification<Transaction> buildSpec(
        Long userId,
        String search,
        String category,
        TransactionType type,
        LocalDate startDate,
        LocalDate endDate
    ) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(root.get("user").get("id"), userId));

            if (type != null) {
                predicates.add(cb.equal(root.get("type"), type));
            }
            if (category != null && !category.isBlank()) {
                predicates.add(cb.equal(root.get("category"), category.trim()));
            }
            if (startDate != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("date"), startDate));
            }
            if (endDate != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("date"), endDate));
            }
            if (search != null && !search.isBlank()) {
                String pattern = "%" + search.trim().toLowerCase() + "%";
                predicates.add(
                    cb.or(
                        cb.like(cb.lower(root.get("title")), pattern),
                        cb.like(cb.lower(cb.coalesce(root.get("description"), "")), pattern)
                    )
                );
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
