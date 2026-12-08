package com.cvgenerator.controller;

import com.cvgenerator.entity.User;
import com.cvgenerator.service.WalletService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/wallet")
@RequiredArgsConstructor
public class WalletController {

    private final WalletService walletService;

    private String getEmailFromAuth() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            return null;
        }
        Object principal = authentication.getPrincipal();
        if (principal instanceof UserDetails) {
            return ((UserDetails) principal).getUsername();
        }
        return principal.toString();
    }

    @GetMapping("/purchase/status")
    public ResponseEntity<Map<String, Boolean>> getPurchaseStatus() {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(Map.of("available", walletService.purchasesAvailable()));
    }

    @PostMapping("/purchase/starter-pack")
    public ResponseEntity<?> purchaseStarterPack() {
        String email = getEmailFromAuth();
        if (email == null) return ResponseEntity.status(401).build();

        try {
            User user = walletService.purchaseStarterPack(email);
            return ResponseEntity.ok(Map.of("downloadCredits", user.getDownloadCredits()));
        } catch (WalletService.PurchasesUnavailableException e) {
            throw e;
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/purchase/refill")
    public ResponseEntity<?> purchaseRefill() {
        String email = getEmailFromAuth();
        if (email == null) return ResponseEntity.status(401).build();

        try {
            User user = walletService.purchaseRefill(email);
            return ResponseEntity.ok(Map.of("downloadCredits", user.getDownloadCredits()));
        } catch (WalletService.PurchasesUnavailableException e) {
            throw e;
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/consume")
    public ResponseEntity<?> consumeCredit() {
        String email = getEmailFromAuth();
        if (email == null) return ResponseEntity.status(401).build();

        try {
            User user = walletService.deductDownloadCredit(email);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Crédito consumido exitosamente",
                "downloadCredits", user.getDownloadCredits()
            ));
        } catch (WalletService.InsufficientCreditsException e) {
            return ResponseEntity.status(402).body(Map.of("error", "Payment Required"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @ExceptionHandler(WalletService.PurchasesUnavailableException.class)
    public ResponseEntity<Map<String, String>> handlePurchasesUnavailable(WalletService.PurchasesUnavailableException e) {
        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of("error", e.getMessage()));
    }
}
