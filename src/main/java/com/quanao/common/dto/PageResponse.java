package com.quanao.common.dto;

import org.springframework.data.domain.Page;

import java.util.List;

/** Khuôn trả về chuẩn cho mọi API có phân trang. */
public record PageResponse<T>(
        List<T> items,
        int page,
        int size,
        long totalElements,
        int totalPages
) {
    public static <T> PageResponse<T> from(Page<?> pageData, List<T> items) {
        return new PageResponse<>(
                items,
                pageData.getNumber(),
                pageData.getSize(),
                pageData.getTotalElements(),
                pageData.getTotalPages()
        );
    }
}
