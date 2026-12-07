package com.cvgenerator.service;

import com.cvgenerator.entity.TransactionLedger;
import com.cvgenerator.entity.User;
import com.cvgenerator.repository.TransactionLedgerRepository;
import com.cvgenerator.repository.UserRepository;
import com.cvgenerator.service.payment.PaymentGateway;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Service
@RequiredArgsConstructor
public class WalletService {

    private final UserRepository userRepository;
    private final TransactionLedgerRepository ledgerRepository;
    private final PaymentGateway paymentGateway;

    @Transactional
    public User purchaseStarterPack(String email) {
        User user = getAccountForUpdate(email);
        BigDecimal amount = new BigDecimal("50.00");
        if (!paymentGateway.processPayment(user.getId(), "STARTER_PACK", amount)) {
            throw new RuntimeException("Payment rejected by gateway");
        }
        recordCreditChange(user, "PURCHASE_STARTER", amount, 10);
        return user;
    }

    @Transactional
    public User purchaseRefill(String email) {
        User user = getAccountForUpdate(email);
        BigDecimal amount = new BigDecimal("10.00");
        if (!paymentGateway.processPayment(user.getId(), "REFILL", amount)) {
            throw new RuntimeException("Payment rejected by gateway");
        }
        recordCreditChange(user, "PURCHASE_REFILL", amount, 1);
        return user;
    }

    @Transactional
    public User deductDownloadCredit(String email) {
        User user = getAccountForUpdate(email);
        if (user.getDownloadCredits() <= 0) {
            throw new InsufficientCreditsException();
        }
        recordCreditChange(user, "DOWNLOAD", BigDecimal.ZERO, -1);
        return user;
    }

    private User getAccountForUpdate(String email) {
        return userRepository.findByEmailForUpdate(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
    }

    private void recordCreditChange(User user, String transactionType, BigDecimal amount, int delta) {
        user.setDownloadCredits(Math.addExact(user.getDownloadCredits(), delta));
        TransactionLedger ledger = new TransactionLedger();
        ledger.setUser(user);
        ledger.setTransactionType(transactionType);
        ledger.setAmountMxn(amount);
        ledger.setCreditsAltered(delta);
        ledgerRepository.save(ledger);
    }

    public static class InsufficientCreditsException extends RuntimeException {
        public InsufficientCreditsException() {
            super("Insufficient credits");
        }
    }
}
