package com.quanao.product;

import com.quanao.catalog.*;
import com.quanao.common.dto.PageResponse;
import com.quanao.common.exception.BusinessException;
import com.quanao.common.exception.ResourceNotFoundException;
import com.quanao.product.ProductDtos.ProductDetailResponse;
import com.quanao.product.ProductDtos.ProductRequest;
import com.quanao.product.ProductDtos.ProductSummaryResponse;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyIterable;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    @Mock ProductModelRepository models;
    @Mock ProductVariantRepository variants;
    @Mock ColorRepository colors;
    @Mock SizeRepository sizes;
    @Mock CategoryRepository categories;

    ProductService service;

    @BeforeEach
    void setUp() {
        service = new ProductService(models, variants, colors, sizes, categories);
    }

    private Color color(Long id, String name, String hex) {
        Color c = new Color();
        ReflectionTestUtils.setField(c, "id", id);
        c.setName(name);
        c.setHexCode(hex);
        return c;
    }

    private Size size(Long id, String name, int order) {
        Size s = new Size();
        ReflectionTestUtils.setField(s, "id", id);
        s.setName(name);
        s.setSortOrder(order);
        return s;
    }

    private Category category(Long id, String name) {
        Category c = new Category();
        ReflectionTestUtils.setField(c, "id", id);
        c.setName(name);
        return c;
    }

    @Test
    void create_generatesCartesianVariants() {
        Color red = color(1L, "Đỏ", "#DC2626");
        Color black = color(2L, "Đen", "#0F172A");
        Size s = size(10L, "S", 1);
        Size m = size(11L, "M", 2);
        Category ao = category(5L, "Áo thun");

        when(models.existsByCodeIgnoreCase("AT-01")).thenReturn(false);
        when(categories.findById(5L)).thenReturn(Optional.of(ao));
        when(models.save(any(ProductModel.class))).thenAnswer(inv -> {
            ProductModel pm = inv.getArgument(0);
            ReflectionTestUtils.setField(pm, "id", 100L);
            return pm;
        });
        when(colors.findAllById(List.of(1L, 2L))).thenReturn(List.of(red, black));
        when(sizes.findAllById(List.of(10L, 11L))).thenReturn(List.of(s, m));
        when(variants.saveAll(anyIterable())).thenAnswer(inv -> {
            List<ProductVariant> list = new ArrayList<>();
            long vid = 1L;
            for (Object o : (Iterable<?>) inv.getArgument(0)) {
                ProductVariant v = (ProductVariant) o;
                ReflectionTestUtils.setField(v, "id", vid++);
                list.add(v);
            }
            return list;
        });

        ProductRequest req = new ProductRequest(
                "  AT-01  ", "Áo thun", 5L, "Cotton 100%",
                new BigDecimal("85000"), new BigDecimal("50000"),
                false, true, null, "Ghi chú", List.of(1L, 2L), List.of(10L, 11L)
        );

        ProductDetailResponse res = service.create(req);

        assertEquals("AT-01", res.code());
        assertEquals("Áo thun", res.categoryName());
        assertEquals("Cotton 100%", res.material());
        assertEquals(4, res.variants().size());
        assertTrue(res.variants().stream().allMatch(v -> v.active() && v.stockQuantity() == 0));
    }

    @Test
    void create_emptyColorsAndSizes_assignsDefaultColorAndFreesize() {
        Color defColor = color(99L, "Mặc định", "#CBD5E1");
        Size defSize = size(88L, "Freesize", 0);

        when(models.existsByCodeIgnoreCase("PK-01")).thenReturn(false);
        when(models.save(any(ProductModel.class))).thenAnswer(inv -> {
            ProductModel pm = inv.getArgument(0);
            ReflectionTestUtils.setField(pm, "id", 101L);
            return pm;
        });
        when(colors.findByNameIgnoreCase("Mặc định")).thenReturn(Optional.of(defColor));
        when(sizes.findByNameIgnoreCase("Freesize")).thenReturn(Optional.of(defSize));
        when(variants.saveAll(anyIterable())).thenAnswer(inv -> {
            List<ProductVariant> list = new ArrayList<>();
            for (Object o : (Iterable<?>) inv.getArgument(0)) {
                ProductVariant v = (ProductVariant) o;
                ReflectionTestUtils.setField(v, "id", 1L);
                list.add(v);
            }
            return list;
        });

        ProductRequest req = new ProductRequest(
                "PK-01", "Khăn choàng", null, "Lụa",
                new BigDecimal("60000"), new BigDecimal("35000"),
                false, true, null, null, List.of(), List.of()
        );

        ProductDetailResponse res = service.create(req);

        assertEquals(1, res.variants().size());
        assertEquals("Mặc định", res.variants().get(0).colorName());
        assertEquals("Freesize", res.variants().get(0).sizeName());
    }

    @Test
    void create_duplicateCode_throwsBusinessException() {
        when(models.existsByCodeIgnoreCase("AT-01")).thenReturn(true);

        ProductRequest req = new ProductRequest(
                "AT-01", "Áo thun", null, null, BigDecimal.TEN, BigDecimal.ONE,
                false, true, null, null, List.of(), List.of()
        );

        assertThrows(BusinessException.class, () -> service.create(req));
        verify(models, never()).save(any());
    }

    @Test
    void update_unselectedVariants_areSoftDeactivated_notDeleted() {
        Color red = color(1L, "Đỏ", "#DC2626");
        Color black = color(2L, "Đen", "#0F172A");
        Size s = size(10L, "S", 1);

        ProductModel existing = new ProductModel();
        ReflectionTestUtils.setField(existing, "id", 100L);
        existing.setCode("AT-01");
        existing.setName("Áo thun");

        ProductVariant vRed = new ProductVariant(existing, red, s);
        ReflectionTestUtils.setField(vRed, "id", 1L);
        vRed.setStockQuantity(20);

        ProductVariant vBlack = new ProductVariant(existing, black, s);
        ReflectionTestUtils.setField(vBlack, "id", 2L);
        vBlack.setStockQuantity(5);

        when(models.findById(100L)).thenReturn(Optional.of(existing));
        when(models.existsByCodeIgnoreCaseAndIdNot("AT-01", 100L)).thenReturn(false);
        when(models.save(any(ProductModel.class))).thenAnswer(inv -> inv.getArgument(0));
        when(colors.findAllById(List.of(1L))).thenReturn(List.of(red));
        when(sizes.findAllById(List.of(10L))).thenReturn(List.of(s));
        when(variants.findByModelIdOrderByColorIdAscSizeIdAsc(100L)).thenReturn(List.of(vRed, vBlack));
        when(variants.saveAll(anyIterable())).thenAnswer(inv -> inv.getArgument(0));

        ProductRequest req = new ProductRequest(
                "AT-01", "Áo thun mới", null, null, new BigDecimal("90000"), new BigDecimal("50000"),
                false, true, null, null, List.of(1L), List.of(10L)
        );

        ProductDetailResponse res = service.update(100L, req);

        assertTrue(vRed.isActive());
        assertEquals(20, vRed.getStockQuantity());
        assertFalse(vBlack.isActive());
        assertEquals(2, res.variants().size());
    }

    @Test
    void getById_notFound_throwsResourceNotFound() {
        when(models.findById(999L)).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> service.getById(999L));
    }

    @Test
    void list_returnsPagedResponse() {
        ProductModel pm = new ProductModel();
        ReflectionTestUtils.setField(pm, "id", 1L);
        pm.setCode("AT-01");
        pm.setName("Áo thun");

        when(models.search(eq(""), isNull(), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(pm), PageRequest.of(0, 10), 25));
        when(variants.findByModelIdIn(List.of(1L))).thenReturn(List.of());

        PageResponse<ProductSummaryResponse> res = service.list(null, null, 0, 10);

        assertEquals(1, res.items().size());
        assertEquals(0, res.page());
        assertEquals(10, res.size());
        assertEquals(25, res.totalElements());
        assertEquals(3, res.totalPages());
    }
}
