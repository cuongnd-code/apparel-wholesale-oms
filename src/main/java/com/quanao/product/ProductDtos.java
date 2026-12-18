package com.quanao.product;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.List;

public final class ProductDtos {
    private ProductDtos() {}

    public record ProductRequest(
            @NotBlank(message = "Mã mẫu không được để trống")
            @Size(max = 50, message = "Mã mẫu tối đa 50 ký tự") String code,
            @NotBlank(message = "Tên mẫu không được để trống")
            @Size(max = 200, message = "Tên mẫu tối đa 200 ký tự") String name,
            Long categoryId,
            @Size(max = 150, message = "Chất liệu tối đa 150 ký tự") String material,
            @NotNull(message = "Giá sỉ không được để trống")
            @DecimalMin(value = "0", message = "Giá sỉ phải >= 0") BigDecimal wholesalePrice,
            @NotNull(message = "Giá vốn không được để trống")
            @DecimalMin(value = "0", message = "Giá vốn phải >= 0") BigDecimal purchasePrice,
            Boolean unlimited,
            Boolean active,
            @Size(max = 500, message = "Link ảnh tối đa 500 ký tự") String imageUrl,
            String note,
            List<Long> colorIds,
            List<Long> sizeIds
    ) {}

    public record VariantResponse(
            Long id,
            Long colorId,
            String colorName,
            String colorHex,
            Long sizeId,
            String sizeName,
            int sizeSortOrder,
            int stockQuantity,
            boolean active
    ) {}

    public record ProductSummaryResponse(
            Long id,
            String code,
            String name,
            Long categoryId,
            String categoryName,
            String material,
            BigDecimal wholesalePrice,
            BigDecimal purchasePrice,
            boolean unlimited,
            boolean active,
            String imageUrl,
            int variantCount,
            int totalStock
    ) {}

    public record ProductDetailResponse(
            Long id,
            String code,
            String name,
            Long categoryId,
            String categoryName,
            String material,
            BigDecimal wholesalePrice,
            BigDecimal purchasePrice,
            boolean unlimited,
            boolean active,
            String imageUrl,
            String note,
            List<Long> colorIds,
            List<Long> sizeIds,
            List<VariantResponse> variants
    ) {}
}
