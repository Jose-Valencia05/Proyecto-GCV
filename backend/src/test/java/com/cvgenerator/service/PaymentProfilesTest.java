package com.cvgenerator.service;

import com.cvgenerator.entity.TransactionLedger;
import com.cvgenerator.entity.User;
import com.cvgenerator.repository.TransactionLedgerRepository;
import com.cvgenerator.repository.UserRepository;
import com.cvgenerator.service.payment.MockPaymentGatewayImpl;
import com.cvgenerator.service.payment.PaymentGateway;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class PaymentProfilesTest {
    private final UserRepository users = mock(UserRepository.class);
    private final TransactionLedgerRepository ledger = mock(TransactionLedgerRepository.class);
    private final ApplicationContextRunner contextRunner = new ApplicationContextRunner()
            .withBean(UserRepository.class, () -> users)
            .withBean(TransactionLedgerRepository.class, () -> ledger)
            .withUserConfiguration(WalletService.class, MockPaymentGatewayImpl.class);

    @Test
    void testProfileEnablesSimulatedPurchases() {
        withProfiles("test-payments").run(context -> {
            assertThat(context).hasSingleBean(PaymentGateway.class);
            WalletService wallet = context.getBean(WalletService.class);
            assertThat(wallet.purchasesAvailable()).isTrue();

            String email = "buyer@example.test";
            User user = new User();
            user.setId(1L);
            when(users.findByEmailForUpdate(email)).thenReturn(Optional.of(user));
            assertThat(wallet.purchaseStarterPack(email).getDownloadCredits()).isEqualTo(10);
            assertThat(wallet.purchaseRefill(email).getDownloadCredits()).isEqualTo(11);
            verify(ledger, times(2)).save(any(TransactionLedger.class));
        });
    }

    @ParameterizedTest
    @ValueSource(strings = {"", "prod", "production", "prod,test-payments", "production,test-payments"})
    void simulationStaysDisabledOutsideTests(String profiles) {
        String[] activeProfiles = profiles.isBlank() ? new String[0] : profiles.split(",");
        withProfiles(activeProfiles).run(context -> {
            assertThat(context).doesNotHaveBean(PaymentGateway.class);
            assertThat(context.getBean(WalletService.class).purchasesAvailable()).isFalse();
        });
    }

    private ApplicationContextRunner withProfiles(String... profiles) {
        return contextRunner.withInitializer(context -> context.getEnvironment().setActiveProfiles(profiles));
    }
}
