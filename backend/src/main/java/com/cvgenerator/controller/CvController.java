package com.cvgenerator.controller;

import com.cvgenerator.service.CvService;
import com.cvgenerator.service.dto.CvDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;
import java.util.Map;

@RestController
@RequestMapping("/api/cv")
@RequiredArgsConstructor
public class CvController {
    private final CvService cvService;

    @GetMapping("/me")
    public CvDTO getMyCv(Principal principal) {
        return cvService.getMyCv(principal.getName());
    }

    @PostMapping("/me")
    public CvDTO saveMyCv(Principal principal, @RequestBody CvDTO cv) {
        return cvService.saveMyCv(principal.getName(), cv);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, String>> handleInvalidCv(IllegalArgumentException exception) {
        return ResponseEntity.badRequest().body(Map.of("error", exception.getMessage()));
    }
}
