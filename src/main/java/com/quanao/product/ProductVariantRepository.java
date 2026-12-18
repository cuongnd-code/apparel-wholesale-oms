package com.quanao.product;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProductVariantRepository extends JpaRepository<ProductVariant, Long> {
    List<ProductVariant> findByModelIdOrderByColorIdAscSizeIdAsc(Long modelId);
    List<ProductVariant> findByModelIdIn(List<Long> modelIds);
}
