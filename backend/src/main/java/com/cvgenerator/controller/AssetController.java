package com.cvgenerator.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Base64;
import java.util.Map;

@RestController
@RequestMapping("/api/cv")
public class AssetController {

    @PostMapping("/upload-photo")
    public ResponseEntity<Map<String, String>> uploadPhoto(@RequestParam("file") MultipartFile file) {
        try {
            String contentType = file.getContentType();
            String base64Image = Base64.getEncoder().encodeToString(file.getBytes());
            String dataUrl = "data:" + contentType + ";base64," + base64Image;
            return ResponseEntity.ok(Map.of("url", dataUrl));
        } catch (Exception e) {
            return ResponseEntity.status(500).build();
        }
    }
}
