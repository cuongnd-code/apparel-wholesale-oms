package com.quanao.media;

import com.quanao.common.exception.BusinessException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.mock.web.MockMultipartFile;

import java.nio.file.Files;
import java.nio.file.Path;

import static org.junit.jupiter.api.Assertions.*;

class MediaServiceTest {

    @TempDir
    Path tempDir;

    @Test
    void saveProductImage_validJpeg_savesAndReturnsUrl() {
        MediaService service = new MediaService(tempDir.toString());
        MockMultipartFile file = new MockMultipartFile("file", "ao.jpg", "image/jpeg", new byte[]{1, 2, 3, 4});

        String url = service.saveProductImage(file);

        assertTrue(url.startsWith("/uploads/products/"));
        assertTrue(url.endsWith(".jpg"));
        String filename = url.substring("/uploads/products/".length());
        assertTrue(Files.exists(tempDir.resolve("products").resolve(filename)));
    }

    @Test
    void saveProductImage_emptyFile_throwsBusinessException() {
        MediaService service = new MediaService(tempDir.toString());
        MockMultipartFile file = new MockMultipartFile("file", "empty.jpg", "image/jpeg", new byte[0]);

        assertThrows(BusinessException.class, () -> service.saveProductImage(file));
    }

    @Test
    void saveProductImage_unsupportedType_throwsBusinessException() {
        MediaService service = new MediaService(tempDir.toString());
        MockMultipartFile file = new MockMultipartFile("file", "doc.pdf", "application/pdf", new byte[]{1, 2, 3});

        assertThrows(BusinessException.class, () -> service.saveProductImage(file));
    }

    @Test
    void saveProductImage_over5MB_throwsBusinessException() {
        MediaService service = new MediaService(tempDir.toString());
        byte[] big = new byte[(int) (MediaService.MAX_BYTES + 1)];
        MockMultipartFile file = new MockMultipartFile("file", "huge.png", "image/png", big);

        assertThrows(BusinessException.class, () -> service.saveProductImage(file));
    }
}
