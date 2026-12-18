package com.quanao.product;

import com.quanao.catalog.*;
import com.quanao.common.dto.PageResponse;
import com.quanao.common.exception.BusinessException;
import com.quanao.common.exception.ResourceNotFoundException;
import com.quanao.product.ProductDtos.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class ProductService {

    static final String DEFAULT_COLOR_NAME = "Mặc định";
    static final String DEFAULT_COLOR_HEX = "#CBD5E1";
    static final String DEFAULT_SIZE_NAME = "Freesize";

    private final ProductModelRepository models;
    private final ProductVariantRepository variants;
    private final ColorRepository colors;
    private final SizeRepository sizes;
    private final CategoryRepository categories;

    public ProductService(
            ProductModelRepository models,
            ProductVariantRepository variants,
            ColorRepository colors,
            SizeRepository sizes,
            CategoryRepository categories
    ) {
        this.models = models;
        this.variants = variants;
        this.colors = colors;
        this.sizes = sizes;
        this.categories = categories;
    }

    @Transactional(readOnly = true)
    public PageResponse<ProductSummaryResponse> list(String keyword, Long categoryId, int page, int size) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 100);
        String q = keyword == null ? "" : keyword.trim().toLowerCase(Locale.ROOT);
        String pattern = q.isEmpty() ? "" : "%" + q + "%";

        Page<ProductModel> pageData = models.search(
                pattern,
                categoryId,
                PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, "createdAt"))
        );

        List<ProductModel> content = pageData.getContent();
        if (content.isEmpty()) {
            return PageResponse.from(pageData, List.of());
        }

        List<Long> ids = content.stream().map(ProductModel::getId).toList();
        Map<Long, List<ProductVariant>> byModel = variants.findByModelIdIn(ids).stream()
                .collect(Collectors.groupingBy(v -> v.getModel().getId()));

        List<ProductSummaryResponse> items = content.stream().map(m -> {
            List<ProductVariant> activeVariants = byModel.getOrDefault(m.getId(), List.of()).stream()
                    .filter(ProductVariant::isActive).toList();
            int totalStock = activeVariants.stream().mapToInt(ProductVariant::getStockQuantity).sum();
            return new ProductSummaryResponse(
                    m.getId(), m.getCode(), m.getName(),
                    m.getCategory() != null ? m.getCategory().getId() : null,
                    m.getCategory() != null ? m.getCategory().getName() : null,
                    m.getMaterial(),
                    m.getWholesalePrice(), m.getPurchasePrice(),
                    m.isUnlimited(), m.isActive(), m.getImageUrl(),
                    activeVariants.size(), totalStock
            );
        }).toList();

        return PageResponse.from(pageData, items);
    }

    @Transactional(readOnly = true)
    public ProductDetailResponse getById(Long id) {
        ProductModel m = models.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy mẫu #" + id));
        List<ProductVariant> list = variants.findByModelIdOrderByColorIdAscSizeIdAsc(id);
        return toDetail(m, list);
    }

    @Transactional
    public ProductDetailResponse create(ProductRequest req) {
        String code = req.code().trim();
        if (models.existsByCodeIgnoreCase(code)) {
            throw new BusinessException("Mã mẫu \"" + code + "\" đã tồn tại");
        }
        ProductModel m = new ProductModel();
        apply(m, req, code);
        m = models.save(m);

        List<ProductVariant> created = syncVariants(m, List.of(), req.colorIds(), req.sizeIds());
        return toDetail(m, created);
    }

    @Transactional
    public ProductDetailResponse update(Long id, ProductRequest req) {
        ProductModel m = models.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy mẫu #" + id));
        String code = req.code().trim();
        if (models.existsByCodeIgnoreCaseAndIdNot(code, id)) {
            throw new BusinessException("Mã mẫu \"" + code + "\" đã tồn tại");
        }
        apply(m, req, code);
        m.setUpdatedAt(Instant.now());
        m = models.save(m);

        List<ProductVariant> existing = variants.findByModelIdOrderByColorIdAscSizeIdAsc(id);
        List<ProductVariant> synced = syncVariants(m, existing, req.colorIds(), req.sizeIds());
        return toDetail(m, synced);
    }

    @Transactional
    public void delete(Long id) {
        ProductModel m = models.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy mẫu #" + id));
        models.delete(m);
    }

    private void apply(ProductModel m, ProductRequest req, String code) {
        m.setCode(code);
        m.setName(req.name().trim());
        if (req.categoryId() != null) {
            Category cat = categories.findById(req.categoryId())
                    .orElseThrow(() -> new BusinessException("Loại sản phẩm không tồn tại"));
            m.setCategory(cat);
        } else {
            m.setCategory(null);
        }
        String mat = req.material() == null ? null : req.material().trim();
        m.setMaterial(mat == null || mat.isEmpty() ? null : mat);
        m.setWholesalePrice(req.wholesalePrice());
        m.setPurchasePrice(req.purchasePrice());
        if (req.unlimited() != null) m.setUnlimited(req.unlimited());
        if (req.active() != null) m.setActive(req.active());
        String img = req.imageUrl() == null ? null : req.imageUrl().trim();
        m.setImageUrl(img == null || img.isEmpty() ? null : img);
        String note = req.note() == null ? null : req.note().trim();
        m.setNote(note == null || note.isEmpty() ? null : note);
    }

    private Color getOrCreateDefaultColor() {
        return colors.findByNameIgnoreCase(DEFAULT_COLOR_NAME).orElseGet(() -> {
            Color c = new Color();
            c.setName(DEFAULT_COLOR_NAME);
            c.setHexCode(DEFAULT_COLOR_HEX);
            c.setActive(true);
            return colors.save(c);
        });
    }

    private Size getOrCreateDefaultSize() {
        return sizes.findByNameIgnoreCase(DEFAULT_SIZE_NAME).orElseGet(() -> {
            Size s = new Size();
            s.setName(DEFAULT_SIZE_NAME);
            s.setSortOrder(0);
            s.setActive(true);
            return sizes.save(s);
        });
    }

    /**
     * Đồng bộ ma trận Màu × Size:
     * - Nếu bỏ trống Màu -> tự gán "Mặc định"; bỏ trống Size -> tự gán "Freesize".
     * - Tổ hợp mới: tạo biến thể (tồn = 0, active = true).
     * - Tổ hợp cũ vẫn chọn: mở lại active = true (giữ nguyên tồn kho).
     * - Tổ hợp cũ bị bỏ chọn: ẩn active = false (bảo toàn lịch sử).
     */
    private List<ProductVariant> syncVariants(
            ProductModel model,
            List<ProductVariant> existing,
            List<Long> rawColorIds,
            List<Long> rawSizeIds
    ) {
        List<Long> colorIds = rawColorIds == null ? List.of() : rawColorIds.stream().distinct().toList();
        List<Long> sizeIds = rawSizeIds == null ? List.of() : rawSizeIds.stream().distinct().toList();

        Map<Long, Color> colorMap;
        if (colorIds.isEmpty()) {
            Color def = getOrCreateDefaultColor();
            colorIds = List.of(def.getId());
            colorMap = Map.of(def.getId(), def);
        } else {
            colorMap = colors.findAllById(colorIds).stream().collect(Collectors.toMap(Color::getId, Function.identity()));
            if (colorMap.size() != colorIds.size()) {
                throw new BusinessException("Có màu sắc không tồn tại trong danh mục");
            }
        }

        Map<Long, Size> sizeMap;
        if (sizeIds.isEmpty()) {
            Size def = getOrCreateDefaultSize();
            sizeIds = List.of(def.getId());
            sizeMap = Map.of(def.getId(), def);
        } else {
            sizeMap = sizes.findAllById(sizeIds).stream().collect(Collectors.toMap(Size::getId, Function.identity()));
            if (sizeMap.size() != sizeIds.size()) {
                throw new BusinessException("Có kích cỡ không tồn tại trong danh mục");
            }
        }

        Map<String, ProductVariant> existingByKey = new LinkedHashMap<>();
        for (ProductVariant v : existing) {
            existingByKey.put(key(v.getColor().getId(), v.getSize().getId()), v);
        }

        Set<String> desiredKeys = new HashSet<>();
        List<ProductVariant> toSave = new ArrayList<>();

        for (Long cid : colorIds) {
            for (Long sid : sizeIds) {
                String k = key(cid, sid);
                desiredKeys.add(k);
                ProductVariant found = existingByKey.get(k);
                if (found != null) {
                    found.setActive(true);
                    toSave.add(found);
                } else {
                    toSave.add(new ProductVariant(model, colorMap.get(cid), sizeMap.get(sid)));
                }
            }
        }

        for (ProductVariant v : existing) {
            if (!desiredKeys.contains(key(v.getColor().getId(), v.getSize().getId()))) {
                v.setActive(false);
                toSave.add(v);
            }
        }

        return variants.saveAll(toSave);
    }

    private static String key(Long colorId, Long sizeId) {
        return colorId + ":" + sizeId;
    }

    private ProductDetailResponse toDetail(ProductModel m, List<ProductVariant> list) {
        List<VariantResponse> vDtos = list.stream()
                .sorted(Comparator.comparing((ProductVariant v) -> v.getColor().getName())
                        .thenComparingInt(v -> v.getSize().getSortOrder())
                        .thenComparing(v -> v.getSize().getName()))
                .map(v -> new VariantResponse(
                        v.getId(),
                        v.getColor().getId(), v.getColor().getName(), v.getColor().getHexCode(),
                        v.getSize().getId(), v.getSize().getName(), v.getSize().getSortOrder(),
                        v.getStockQuantity(), v.isActive()
                ))
                .toList();

        List<Long> activeColorIds = vDtos.stream().filter(VariantResponse::active)
                .map(VariantResponse::colorId).distinct().toList();
        List<Long> activeSizeIds = vDtos.stream().filter(VariantResponse::active)
                .map(VariantResponse::sizeId).distinct().toList();

        return new ProductDetailResponse(
                m.getId(), m.getCode(), m.getName(),
                m.getCategory() != null ? m.getCategory().getId() : null,
                m.getCategory() != null ? m.getCategory().getName() : null,
                m.getMaterial(),
                m.getWholesalePrice(), m.getPurchasePrice(),
                m.isUnlimited(), m.isActive(), m.getImageUrl(), m.getNote(),
                activeColorIds, activeSizeIds, vDtos
        );
    }
}
