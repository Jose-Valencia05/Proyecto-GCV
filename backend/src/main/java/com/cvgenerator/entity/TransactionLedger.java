package com.cvgenerator.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "tab_transaction_ledger")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class TransactionLedger {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "transaction_type", nullable = false, length = 50)
    private String transactionType; // e.g. "PURCHASE", "DOWNLOAD"

    @Column(name = "amount_mxn")
    private BigDecimal amountMxn;

    @Column(name = "credits_altered", nullable = false)
    private Integer creditsAltered;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}
