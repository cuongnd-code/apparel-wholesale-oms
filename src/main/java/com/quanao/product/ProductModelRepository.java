package com.quanao.product;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ProductModelRepository extends JpaRepository<ProductModel, Long> {
    boolean existsByCodeIgnoreCase(String code);
    boolean existsByCodeIgnoreCaseAndIdNot(String code, Long id);
    List<ProductModel> findAllByOrderByCreatedAtDesc();

    @Query(
            value = """
                    SELECT m FROM ProductModel m
                    LEFT JOIN FETCH m.category
                    WHERE (:categoryId IS NULL OR m.category.id = :categoryId)
                      AND (:pattern = '' OR LOWER(m.code) LIKE :pattern
                           OR LOWER(m.name) LIKE :pattern
                           OR LOWER(COALESCE(m.material, '')) LIKE :pattern)
                    """,
            countQuery = """
                    SELECT COUNT(m) FROM ProductModel m
                    WHERE (:categoryId IS NULL OR m.category.id = :categoryId)
                      AND (:pattern = '' OR LOWER(m.code) LIKE :pattern
                           OR LOWER(m.name) LIKE :pattern
                           OR LOWER(COALESCE(m.material, '')) LIKE :pattern)
                    """
    )
    Page<ProductModel> search(@Param("pattern") String pattern, @Param("categoryId") Long categoryId, Pageable pageable);
}
