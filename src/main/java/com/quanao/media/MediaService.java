package com.quanao.media;

import com.quanao.common.exception.BusinessException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.Map;
import java.util.UUID;

@Service
public class MediaService {

    static final long MAX_BYTES = 5L * 1024 * 1024; // 5MB

    private static final Map<String, String> ALLOWED_TYPES = Map.of(
            "image/jpeg", ".jpg",
            "image/png", ".png",
            "image/webp", ".webp"
    );

    private final Path productsDir;

    public MediaService(@Value("${app.upload.dir:uploads}") String uploadDir) {
        this.productsDir = Path.of(uploadDir).toAbsolutePath().normalize().resolve("products");
    }

    public String saveProductImage(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException("Vui lòng chọn file ảnh để tải lên");
        }
        if (file.getSize() > MAX_BYTES) {
            throw new BusinessException("Ảnh vượt quá dung lượng tối đa 5MB");
        }
        String contentType = file.getContentType();
        String ext = contentType == null ? null : ALLOWED_TYPES.get(contentType.toLowerCase());
        if (ext == null) {
            throw new BusinessException("Chỉ hỗ trợ ảnh định dạng JPG, PNG hoặc WebP");
        }

        String filename = UUID.randomUUID() + ext;
        try {
            Files.createDirectories(productsDir);
            Path target = productsDir.resolve(filename).normalize();
            if (!target.startsWith(productsDir)) {
                throw new BusinessException("Đường dẫn lưu file không hợp lệ");
            }
            try (InputStream in = file.getInputStream()) {
                Files.copy(in, target, StandardCopyOption.REPLACE_EXISTING);
            }
            return "/uploads/products/" + filename;
        } catch (IOException e) {
            throw new BusinessException("Không thể lưu file ảnh: " + e.getMessage());
        }
    }
}
