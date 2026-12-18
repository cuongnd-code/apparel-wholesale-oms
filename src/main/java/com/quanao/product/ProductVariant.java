package com.quanao.product;

import jakarta.persistence.*;
import com.quanao.catalog.Color;
import com.quanao.catalog.Size;

@Entity
@Table(
        name = "product_variants",
        uniqueConstraints = @UniqueConstraint(columnNames = {"model_id", "color_id", "size_id"})
)
public class ProductVariant {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "model_id", nullable = false)
    private ProductModel model;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "color_id", nullable = false)
    private Color color;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "size_id", nullable = false)
    private Size size;

    @Column(name = "stock_quantity", nullable = false)
    private int stockQuantity = 0;

    @Column(nullable = false)
    private boolean active = true;

    public ProductVariant() {}

    public ProductVariant(ProductModel model, Color color, Size size) {
        this.model = model;
        this.color = color;
        this.size = size;
    }

    public Long getId() { return id; }
    public ProductModel getModel() { return model; }
    public Color getColor() { return color; }
    public Size getSize() { return size; }
    public int getStockQuantity() { return stockQuantity; }
    public void setStockQuantity(int stockQuantity) { this.stockQuantity = stockQuantity; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
