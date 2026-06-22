package com.cvgenerator.service;

import com.cvgenerator.entity.Asset;
import com.cvgenerator.entity.User;
import com.cvgenerator.repository.AssetRepository;
import com.cvgenerator.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class AssetService {

    private final AssetRepository assetRepository;
    private final UserRepository userRepository;

    // Define the local upload directory
    private final String UPLOAD_DIR = "uploads/";

    @Transactional
    public String uploadPhoto(String email, MultipartFile file) throws IOException {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        if (file.isEmpty()) {
            throw new IllegalArgumentException("File is empty");
        }

        // Create directory if it doesn't exist
        File directory = new File(UPLOAD_DIR);
        if (!directory.exists()) {
            directory.mkdirs();
        }

        // Generate unique file name
        String originalFilename = file.getOriginalFilename();
        String extension = "";
        if (originalFilename != null && originalFilename.contains(".")) {
            extension = originalFilename.substring(originalFilename.lastIndexOf("."));
        }
        String newFileName = UUID.randomUUID().toString() + extension;
        Path filePath = Paths.get(UPLOAD_DIR, newFileName);

        // Save the file locally
        Files.write(filePath, file.getBytes());

        // Construct the public URL (assuming backend runs on localhost:8080)
        String publicUrl = "http://localhost:8080/uploads/" + newFileName;

        // Save to Database
        Asset asset = new Asset();
        asset.setUser(user);
        asset.setFileName(newFileName);
        asset.setUrl(publicUrl);
        assetRepository.save(asset);

        log.info("Photo uploaded for user {}: {}", email, publicUrl);
        return publicUrl;
    }
}
