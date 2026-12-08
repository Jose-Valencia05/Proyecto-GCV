package com.cvgenerator.service;

import com.cvgenerator.entity.Asset;
import com.cvgenerator.entity.User;
import com.cvgenerator.repository.AssetRepository;
import com.cvgenerator.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import javax.imageio.ImageReadParam;
import javax.imageio.ImageReader;
import javax.imageio.stream.MemoryCacheImageInputStream;
import javax.imageio.stream.MemoryCacheImageOutputStream;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.LinkOption;
import java.nio.file.NoSuchFileException;
import java.nio.file.Path;
import java.util.Iterator;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.regex.Pattern;

@Service
public class AssetService {
    private static final int MAX_FILE_BYTES = 5 * 1024 * 1024;
    private static final int MAX_SOURCE_DIMENSION = 4096;
    private static final int MAX_STORED_DIMENSION = 1024;
    private static final Pattern PHOTO_NAME = Pattern.compile(
            "[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}(?:\\.[a-zA-Z0-9]{1,12})?");

    private final AssetRepository assetRepository;
    private final UserRepository userRepository;
    private final Path uploadDirectory;

    public AssetService(AssetRepository assetRepository, UserRepository userRepository,
            @Value("${cv.photos.directory:uploads}") String uploadDirectory) {
        this.assetRepository = assetRepository;
        this.userRepository = userRepository;
        this.uploadDirectory = Path.of(uploadDirectory).toAbsolutePath().normalize();
    }

    public String uploadPhoto(String email, MultipartFile file) throws IOException {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("No se encontró la cuenta."));

        if (file.getSize() > MAX_FILE_BYTES) {
            throw new IllegalArgumentException("La fotografía debe pesar como máximo 5 MB.");
        }
        byte[] normalized;
        try (InputStream source = file.getInputStream()) {
            normalized = normalizePhoto(source);
        }

        String fileName = UUID.randomUUID() + ".png";
        String url = "/api/cv/photos/" + fileName;
        Asset asset = new Asset();
        asset.setUser(user);
        asset.setFileName(fileName);
        asset.setUrl(url);

        Files.createDirectories(uploadDirectory);
        Path destination = Files.createFile(uploadDirectory.resolve(fileName));
        try {
            Files.write(destination, normalized);
            assetRepository.save(asset);
        } catch (IOException | RuntimeException failure) {
            try {
                Files.deleteIfExists(destination);
            } catch (IOException cleanupFailure) {
                failure.addSuppressed(cleanupFailure);
            }
            throw failure;
        }
        return url;
    }

    public Optional<byte[]> getPhoto(String email, String fileName) throws IOException {
        if (!PHOTO_NAME.matcher(fileName).matches() || !assetRepository.existsByFileNameAndUser_Email(fileName, email)) {
            return Optional.empty();
        }
        Path path = uploadDirectory.resolve(fileName);
        if (!Files.isRegularFile(path, LinkOption.NOFOLLOW_LINKS)) {
            return Optional.empty();
        }
        try (InputStream source = Files.newInputStream(path, LinkOption.NOFOLLOW_LINKS)) {
            // Prior uploads may still contain original bytes. Only a validated PNG leaves this API.
            return Optional.of(normalizePhoto(source));
        } catch (IllegalArgumentException | NoSuchFileException e) {
            return Optional.empty();
        }
    }

    private byte[] normalizePhoto(InputStream source) throws IOException {
        byte[] bytes = source.readNBytes(MAX_FILE_BYTES + 1);
        if (bytes.length > MAX_FILE_BYTES) {
            throw new IllegalArgumentException("La fotografía debe pesar como máximo 5 MB.");
        }

        BufferedImage decoded = decodePhoto(bytes);
        double scale = Math.min(1, (double) MAX_STORED_DIMENSION / Math.max(decoded.getWidth(), decoded.getHeight()));
        int width = Math.max(1, (int) Math.round(decoded.getWidth() * scale));
        int height = Math.max(1, (int) Math.round(decoded.getHeight() * scale));
        int type = decoded.getColorModel().hasAlpha() ? BufferedImage.TYPE_INT_ARGB : BufferedImage.TYPE_INT_RGB;
        BufferedImage normalized = new BufferedImage(width, height, type);
        Graphics2D graphics = normalized.createGraphics();
        try {
            graphics.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BICUBIC);
            graphics.drawImage(decoded, 0, 0, width, height, null);
        } finally {
            graphics.dispose();
        }

        ByteArrayOutputStream result = new ByteArrayOutputStream();
        try (MemoryCacheImageOutputStream output = new MemoryCacheImageOutputStream(result)) {
            ImageIO.write(normalized, "png", output);
        }
        return result.toByteArray();
    }

    private BufferedImage decodePhoto(byte[] bytes) {
        try (MemoryCacheImageInputStream input = new MemoryCacheImageInputStream(new ByteArrayInputStream(bytes))) {
            Iterator<ImageReader> readers = ImageIO.getImageReaders(input);
            if (!readers.hasNext()) {
                throw new IllegalArgumentException("Sube una fotografía válida en formato JPEG o PNG.");
            }
            ImageReader reader = readers.next();
            try {
                String format = reader.getFormatName();
                if (!format.equalsIgnoreCase("jpeg") && !format.equalsIgnoreCase("png")) {
                    throw new IllegalArgumentException("Sube una fotografía válida en formato JPEG o PNG.");
                }
                reader.setInput(input, true, true);
                int width = reader.getWidth(0);
                int height = reader.getHeight(0);
                if (width < 1 || height < 1 || width > MAX_SOURCE_DIMENSION || height > MAX_SOURCE_DIMENSION) {
                    throw new IllegalArgumentException("La fotografía debe medir hasta 4096 píxeles por lado.");
                }
                AtomicBoolean warning = new AtomicBoolean();
                reader.addIIOReadWarningListener((ignored, message) -> warning.set(true));
                int sample = Math.max(1, Math.max(width, height) / MAX_STORED_DIMENSION);
                ImageReadParam readParam = reader.getDefaultReadParam();
                readParam.setSourceSubsampling(sample, sample, 0, 0);
                BufferedImage image = reader.read(0, readParam);
                if (warning.get()) {
                    throw new IllegalArgumentException("No se pudo leer la fotografía completa.");
                }
                return image;
            } finally {
                reader.dispose();
            }
        } catch (IOException | IndexOutOfBoundsException e) {
            throw new IllegalArgumentException("No se pudo leer la fotografía completa.", e);
        }
    }
}
