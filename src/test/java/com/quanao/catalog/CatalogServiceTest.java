package com.quanao.catalog;

import com.quanao.catalog.CatalogDtos.ColorRequest;
import com.quanao.catalog.CatalogDtos.ColorResponse;
import com.quanao.catalog.CatalogDtos.SizeRequest;
import com.quanao.common.exception.BusinessException;
import com.quanao.common.exception.ResourceNotFoundException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/** Test đơn vị: dùng "đồ giả" (mock) thay cho DB nên chạy rất nhanh và không cần Postgres. */
@ExtendWith(MockitoExtension.class)
class CatalogServiceTest {

    @Mock ColorRepository colors;
    @Mock SizeRepository sizes;
    @Mock CategoryRepository categories;

    CatalogService service;

    @BeforeEach
    void setUp() {
        service = new CatalogService(colors, sizes, categories);
    }

    @Test
    void createColor_trimsNameAndSaves() {
        when(colors.existsByNameIgnoreCase("Đỏ")).thenReturn(false);
        when(colors.save(any(Color.class))).thenAnswer(inv -> inv.getArgument(0));

        ColorResponse res = service.createColor(new ColorRequest("  Đỏ  ", "#DC2626", true));

        assertEquals("Đỏ", res.name());
        assertEquals("#DC2626", res.hexCode());
        assertTrue(res.active());
        verify(colors).save(any(Color.class));
    }

    @Test
    void createColor_duplicateName_throwsBusinessException() {
        when(colors.existsByNameIgnoreCase("Đỏ")).thenReturn(true);

        assertThrows(BusinessException.class, () -> service.createColor(new ColorRequest("Đỏ", null, null)));
        verify(colors, never()).save(any());
    }

    @Test
    void updateColor_notFound_throwsResourceNotFound() {
        when(colors.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> service.updateColor(99L, new ColorRequest("Xanh", null, null)));
    }

    @Test
    void deleteColor_inUse_isRejected() {
        Color c = new Color();
        c.setName("Đen");
        when(colors.findById(1L)).thenReturn(Optional.of(c));
        when(colors.countVariants(1L)).thenReturn(3L);

        BusinessException ex = assertThrows(BusinessException.class, () -> service.deleteColor(1L));
        assertTrue(ex.getMessage().contains("đang được dùng"));
        verify(colors, never()).delete(any());
    }

    @Test
    void deleteColor_unused_isDeleted() {
        Color c = new Color();
        c.setName("Tím");
        when(colors.findById(2L)).thenReturn(Optional.of(c));
        when(colors.countVariants(2L)).thenReturn(0L);

        service.deleteColor(2L);

        verify(colors).delete(c);
    }

    @Test
    void createSize_duplicateName_throwsBusinessException() {
        when(sizes.existsByNameIgnoreCase("M")).thenReturn(true);

        assertThrows(BusinessException.class, () -> service.createSize(new SizeRequest("M", 2, true)));
    }

    @Test
    void deleteSize_inUse_isRejected() {
        com.quanao.catalog.Size s = new com.quanao.catalog.Size();
        s.setName("L");
        when(sizes.findById(5L)).thenReturn(Optional.of(s));
        when(sizes.countVariants(5L)).thenReturn(1L);

        assertThrows(BusinessException.class, () -> service.deleteSize(5L));
        verify(sizes, never()).delete(any());
    }
}