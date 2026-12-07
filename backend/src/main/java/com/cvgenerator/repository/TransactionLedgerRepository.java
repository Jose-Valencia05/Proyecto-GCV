package com.cvgenerator.repository;

import com.cvgenerator.entity.TransactionLedger;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface TransactionLedgerRepository extends JpaRepository<TransactionLedger, Long> {
}
