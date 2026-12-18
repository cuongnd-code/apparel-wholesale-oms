package com.quanao.catalog;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

/** Chỉ cần khai báo interface, Spring Data tự sinh code SQL (save, findAll, deleteById...). */
public interface ColorRepository extends JpaRepository<Color, Long> {

    Optional<Color> findByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCaseAndIdNot(String name, Long id);

    /** [color_id, số mẫu đang dùng màu đó] */
    @Query(value = "SELECT color_id, COUNT(DISTINCT model_id) FROM product_variants GROUP BY color_id", nativeQuery = true)
    List<Object[]> usageCounts();

    @Query(value = "SELECT COUNT(*) FROM product_variants WHERE color_id = :id", nativeQuery = true)
    long countVariants(Long id);
}