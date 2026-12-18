package com.quanao.catalog;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface SizeRepository extends JpaRepository<Size, Long> {

    Optional<Size> findByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCaseAndIdNot(String name, Long id);

    List<Size> findAllByOrderBySortOrderAscIdAsc();

    @Query(value = "SELECT size_id, COUNT(DISTINCT model_id) FROM product_variants GROUP BY size_id", nativeQuery = true)
    List<Object[]> usageCounts();

    @Query(value = "SELECT COUNT(*) FROM product_variants WHERE size_id = :id", nativeQuery = true)
    long countVariants(Long id);
}