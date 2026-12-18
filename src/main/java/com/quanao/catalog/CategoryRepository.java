package com.quanao.catalog;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface CategoryRepository extends JpaRepository<Category, Long> {

    boolean existsByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCaseAndIdNot(String name, Long id);

    Optional<Category> findByNameIgnoreCase(String name);

    @Query(value = "SELECT category_id, COUNT(*) FROM product_models WHERE category_id IS NOT NULL GROUP BY category_id", nativeQuery = true)
    List<Object[]> usageCounts();

    @Query(value = "SELECT COUNT(*) FROM product_models WHERE category_id = :id", nativeQuery = true)
    long countModels(Long id);
}
