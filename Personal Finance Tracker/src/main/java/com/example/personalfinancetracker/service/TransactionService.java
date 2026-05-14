package com.example.personalfinancetracker.service;

import com.example.personalfinancetracker.dto.FinancialSummary;
import com.example.personalfinancetracker.dto.TransactionRequest;
import com.example.personalfinancetracker.model.Transaction;
import com.example.personalfinancetracker.model.TransactionType;
import com.example.personalfinancetracker.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Month;
import java.time.format.TextStyle;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TransactionService {

    private final TransactionRepository repository;

    public List<Transaction> getAll() {
        return repository.findAllByOrderByDateDesc();
    }

    public Transaction getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Transaction not found with id: " + id));
    }

    @Transactional
    public Transaction create(TransactionRequest req) {
        Transaction tx = Transaction.builder()
                .title(req.getTitle())
                .description(req.getDescription())
                .amount(req.getAmount())
                .type(req.getType())
                .category(req.getCategory())
                .date(req.getDate())
                .build();
        return repository.save(tx);
    }

    @Transactional
    public Transaction update(Long id, TransactionRequest req) {
        Transaction tx = getById(id);
        tx.setTitle(req.getTitle());
        tx.setDescription(req.getDescription());
        tx.setAmount(req.getAmount());
        tx.setType(req.getType());
        tx.setCategory(req.getCategory());
        tx.setDate(req.getDate());
        return repository.save(tx);
    }

    @Transactional
    public void delete(Long id) {
        if (!repository.existsById(id)) {
            throw new NoSuchElementException("Transaction not found with id: " + id);
        }
        repository.deleteById(id);
    }

    public FinancialSummary getSummary() {
        BigDecimal totalIncome = repository.sumByType(TransactionType.INCOME);
        BigDecimal totalExpenses = repository.sumByType(TransactionType.EXPENSE);
        BigDecimal netBalance = totalIncome.subtract(totalExpenses);

        BigDecimal savingsRate = BigDecimal.ZERO;
        if (totalIncome.compareTo(BigDecimal.ZERO) > 0) {
            savingsRate = netBalance.divide(totalIncome, 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100))
                    .setScale(2, RoundingMode.HALF_UP);
        }

        Map<String, BigDecimal> expensesByCategory = toMap(
                repository.sumAmountGroupedByCategory(TransactionType.EXPENSE));
        Map<String, BigDecimal> incomeByCategory = toMap(
                repository.sumAmountGroupedByCategory(TransactionType.INCOME));

        List<FinancialSummary.MonthlyData> monthlyIncome = toMonthlyData(
                repository.monthlyTotalByType(TransactionType.INCOME));
        List<FinancialSummary.MonthlyData> monthlyExpenses = toMonthlyData(
                repository.monthlyTotalByType(TransactionType.EXPENSE));

        return FinancialSummary.builder()
                .totalIncome(totalIncome)
                .totalExpenses(totalExpenses)
                .netBalance(netBalance)
                .savingsRate(savingsRate)
                .expensesByCategory(expensesByCategory)
                .incomeByCategory(incomeByCategory)
                .monthlyIncome(monthlyIncome)
                .monthlyExpenses(monthlyExpenses)
                .build();
    }

    public List<Transaction> getRecent() {
        return repository.findTop10ByOrderByDateDesc();
    }

    private Map<String, BigDecimal> toMap(List<Object[]> rows) {
        Map<String, BigDecimal> map = new LinkedHashMap<>();
        for (Object[] row : rows) {
            map.put((String) row[0], (BigDecimal) row[1]);
        }
        return map;
    }

    private List<FinancialSummary.MonthlyData> toMonthlyData(List<Object[]> rows) {
        return rows.stream().map(row -> {
            int year = ((Number) row[0]).intValue();
            int month = ((Number) row[1]).intValue();
            String label = Month.of(month).getDisplayName(TextStyle.SHORT, Locale.ENGLISH) + " " + year;
            BigDecimal total = (BigDecimal) row[2];
            return FinancialSummary.MonthlyData.builder()
                    .year(year).month(month).monthLabel(label).total(total)
                    .build();
        }).collect(Collectors.toList());
    }
}
