package com.cvgenerator.service;

import com.cvgenerator.entity.TransactionLedger;
import com.cvgenerator.entity.User;
import com.cvgenerator.repository.TransactionLedgerRepository;
import com.cvgenerator.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Service
@RequiredArgsConstructor
public class WalletService {

    private final UserRepository userRepository;
    private final TransactionLedgerRepository ledgerRepository;
    private final com.cvgenerator.service.payment.PaymentGateway paymentGateway;

    @Transactional
    public User purchaseStarterPack(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        BigDecimal amount = new BigDecimal("50.00");
        boolean success = paymentGateway.processPayment(user.getId(), "STARTER_PACK", amount);
        if (!success) {
            throw new RuntimeException("Payment rejected by gateway");
        }
        
        user.setDownloadCredits(user.getDownloadCredits() + 10);
        userRepository.save(user);

        TransactionLedger ledger = new TransactionLedger();
        ledger.setUser(user);
        ledger.setTransactionType("PURCHASE_STARTER");
        ledger.setAmountMxn(amount);
        ledger.setCreditsAltered(10);
        ledgerRepository.save(ledger);

        return user;
    }

    @Transactional
    public User purchaseRefill(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        BigDecimal amount = new BigDecimal("10.00");
        boolean success = paymentGateway.processPayment(user.getId(), "REFILL", amount);
        if (!success) {
            throw new RuntimeException("Payment rejected by gateway");
        }

        user.setDownloadCredits(user.getDownloadCredits() + 1);
        userRepository.save(user);

        TransactionLedger ledger = new TransactionLedger();
        ledger.setUser(user);
        ledger.setTransactionType("PURCHASE_REFILL");
        ledger.setAmountMxn(amount);
        ledger.setCreditsAltered(1);
        ledgerRepository.save(ledger);

        return user;
    }

    @Transactional
    public User deductDownloadCredit(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getDownloadCredits() <= 0) {
            throw new RuntimeException("Insufficient credits");
        }

        user.setDownloadCredits(user.getDownloadCredits() - 1);
        userRepository.save(user);

        TransactionLedger ledger = new TransactionLedger();
        ledger.setUser(user);
        ledger.setTransactionType("DOWNLOAD");
        ledger.setAmountMxn(BigDecimal.ZERO);
        ledger.setCreditsAltered(-1);
        ledgerRepository.save(ledger);

        return user;
    }
}
