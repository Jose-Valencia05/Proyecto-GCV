package com.cvgenerator.service.payment;

import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
public class MockPaymentGatewayImpl implements PaymentGateway {

    @Override
    public boolean processPayment(Long userId, String packageType, BigDecimal amount) {
        // En un entorno real, aquí se llamaría al API de Stripe o MercadoPago.
        // Simulamos que el Webhook del banco siempre responde "Pago Exitoso".
        System.out.println("MOCK PAYMENT: Processing " + packageType + " for user " + userId + " (Amount: " + amount + " MXN)");
        return true;
    }
}
