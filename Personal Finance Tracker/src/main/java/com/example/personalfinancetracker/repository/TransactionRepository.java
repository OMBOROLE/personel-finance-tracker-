package com.example.personalfinancetracker.repository;

import com.example.personalfinancetracker.model.Transaction;
import com.example.personalfinancetracker.model.TransactionType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    List<Transaction> findByTypeOrderByDateDesc(TransactionType type);

    List<Transaction> findAllByOrderByDateDesc();

    List<Transaction> findByDateBetweenOrderByDateDesc(LocalDate start, LocalDate end);

    List<Transaction> findByCategoryOrderByDateDesc(String category);

    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM Transaction t WHERE t.type = :type")
    BigDecimal sumByType(@Param("type") TransactionType type);

    @Query("SELECT t.category, COALESCE(SUM(t.amount), 0) FROM Transaction t WHERE t.type = :type GROUP BY t.category ORDER BY SUM(t.amount) DESC")
    List<Object[]> sumAmountGroupedByCategory(@Param("type") TransactionType type);

    @Query("SELECT YEAR(t.date) as year, MONTH(t.date) as month, COALESCE(SUM(t.amount), 0) as total " +
           "FROM Transaction t WHERE t.type = :type GROUP BY YEAR(t.date), MONTH(t.date) ORDER BY year DESC, month DESC")
    List<Object[]> monthlyTotalByType(@Param("type") TransactionType type);

    @Query("SELECT t FROM Transaction t ORDER BY t.date DESC LIMIT 10")
    List<Transaction> findTop10ByOrderByDateDesc();
}
