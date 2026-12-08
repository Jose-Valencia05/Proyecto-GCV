package com.cvgenerator.controller;

import com.cvgenerator.service.SummaryService;
import com.cvgenerator.service.dto.SummaryDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;
import java.util.List;
import java.util.Map;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/summaries")
@RequiredArgsConstructor
public class SummaryController {
    private final SummaryService summaryService;

    @GetMapping
    public List<SummaryDTO> getMySummaries(Principal principal) {
        return summaryService.getMySummaries(principal.getName());
    }

    @PostMapping
    public SummaryDTO createSummary(Principal principal, @RequestBody SummaryDTO dto) {
        return summaryService.createSummary(principal.getName(), dto);
    }

    @PutMapping("/{id}")
    public SummaryDTO updateSummary(Principal principal, @PathVariable Long id, @RequestBody SummaryDTO dto) {
        return summaryService.updateSummary(principal.getName(), id, dto);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSummary(Principal principal, @PathVariable Long id) {
        summaryService.deleteSummary(principal.getName(), id);
        return ResponseEntity.ok().build();
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, String>> handleInvalidSummary(IllegalArgumentException exception) {
        return ResponseEntity.badRequest().body(Map.of("error", exception.getMessage()));
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, String>> handleMissingSummary(ResponseStatusException exception) {
        return ResponseEntity.status(exception.getStatusCode()).body(Map.of("error", exception.getReason()));
    }
}
