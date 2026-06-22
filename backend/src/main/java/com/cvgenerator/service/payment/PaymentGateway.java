package com.cvgenerator.service.payment;

import java.math.BigDecimal;

public interface PaymentGateway {
    /**
     * Procesar un pago.
     * @param userId El ID del usuario.
     * @param packageType El tipo de paquete ("STARTER_PACK" o "REFILL").
     * @param amount El monto a cobrar.
     * @return true si el pago fue exitoso, false en caso contrario.
     */
    boolean processPayment(Long userId, String packageType, BigDecimal amount);
}
