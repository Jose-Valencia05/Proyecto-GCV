package com.cvgenerator.controller;

import com.cvgenerator.service.SummaryService;
import com.cvgenerator.service.dto.SummaryDTO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/summaries")
public class SummaryController {

    @Autowired
    private SummaryService summaryService;

    private String getCurrentUserEmail() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return auth.getName();
    }

    @GetMapping
    public ResponseEntity<List<SummaryDTO>> getMySummaries() {
        return ResponseEntity.ok(summaryService.getMySummaries(getCurrentUserEmail()));
    }

    @PostMapping
    public ResponseEntity<SummaryDTO> createSummary(@RequestBody SummaryDTO dto) {
        return ResponseEntity.ok(summaryService.createSummary(getCurrentUserEmail(), dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<SummaryDTO> updateSummary(@PathVariable Long id, @RequestBody SummaryDTO dto) {
        return ResponseEntity.ok(summaryService.updateSummary(getCurrentUserEmail(), id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSummary(@PathVariable Long id) {
        summaryService.deleteSummary(getCurrentUserEmail(), id);
        return ResponseEntity.ok().build();
    }
}
