package com.cvgenerator.controller;

import com.cvgenerator.service.AssetService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.security.Principal;
import java.util.Map;

@RestController
@RequestMapping("/api/cv")
@RequiredArgsConstructor
public class AssetController {
    private final AssetService assetService;

    @PostMapping(value = "/upload-photo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Map<String, String> uploadPhoto(Principal principal, @RequestParam("file") MultipartFile file)
            throws IOException {
        return Map.of("url", assetService.uploadPhoto(principal.getName(), file));
    }

    @GetMapping(value = "/photos/{fileName}", produces = MediaType.IMAGE_PNG_VALUE)
    public ResponseEntity<byte[]> getPhoto(Principal principal, @PathVariable String fileName) throws IOException {
        CacheControl cacheControl = CacheControl.noStore().cachePrivate();
        return assetService.getPhoto(principal.getName(), fileName)
                .map(photo -> ResponseEntity.ok()
                        .cacheControl(cacheControl)
                        .contentType(MediaType.IMAGE_PNG)
                        .body(photo))
                .orElseGet(() -> ResponseEntity.notFound().cacheControl(cacheControl).build());
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, String>> handleInvalidPhoto(IllegalArgumentException exception) {
        return ResponseEntity.badRequest().body(Map.of("error", exception.getMessage()));
    }
}
