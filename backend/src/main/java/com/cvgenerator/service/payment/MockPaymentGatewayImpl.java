package com.cvgenerator.service.payment;

import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
@Profile("test-payments & !prod & !production")
public class MockPaymentGatewayImpl implements PaymentGateway {

    @Override
    public boolean processPayment(Long userId, String packageType, BigDecimal amount) {
        return true;
    }
}
