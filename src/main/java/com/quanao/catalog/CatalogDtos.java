package com.quanao.catalog;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** DTO = dữ liệu trao đổi qua API (không lộ trực tiếp Entity ra ngoài). record = class bất biến gọn. */
public final class CatalogDtos {
    private CatalogDtos() {}

    public record ColorRequest(
            @NotBlank(message = "Tên màu không được để trống")
            @Size(max = 50, message = "Tên màu tối đa 50 ký tự") String name,
            @Pattern(regexp = "^#[0-9A-Fa-f]{6}$", message = "Mã màu phải dạng #RRGGBB") String hexCode,
            Boolean active) {}

    public record ColorResponse(Long id, String name, String hexCode, boolean active, long usedByModels) {}

    public record SizeRequest(
            @NotBlank(message = "Tên size không được để trống")
            @Size(max = 30, message = "Tên size tối đa 30 ký tự") String name,
            Integer sortOrder,
            Boolean active) {}

    public record SizeResponse(Long id, String name, int sortOrder, boolean active, long usedByModels) {}

    public record CategoryRequest(
            @NotBlank(message = "Tên loại sản phẩm không được để trống")
            @Size(max = 80, message = "Tên loại tối đa 80 ký tự") String name,
            Boolean active) {}

    public record CategoryResponse(Long id, String name, boolean active, long usedByModels) {}
}