package com.quanao.catalog;

import com.quanao.catalog.CatalogDtos.*;
import com.quanao.common.exception.BusinessException;
import com.quanao.common.exception.ResourceNotFoundException;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class CatalogService {

    private final ColorRepository colors;
    private final SizeRepository sizes;
    private final CategoryRepository categories;

    public CatalogService(ColorRepository colors, SizeRepository sizes, CategoryRepository categories) {
        this.colors = colors;
        this.sizes = sizes;
        this.categories = categories;
    }

    private static Map<Long, Long> toMap(List<Object[]> rows) {
        Map<Long, Long> map = new HashMap<>();
        for (Object[] r : rows) {
            map.put(((Number) r[0]).longValue(), ((Number) r[1]).longValue());
        }
        return map;
    }

    // ---------- MÀU SẮC ----------
    @Transactional(readOnly = true)
    public List<ColorResponse> listColors() {
        Map<Long, Long> usage = toMap(colors.usageCounts());
        return colors.findAll(Sort.by("name")).stream()
                .map(c -> toResponse(c, usage.getOrDefault(c.getId(), 0L))).toList();
    }

    @Transactional
    public ColorResponse createColor(ColorRequest req) {
        String name = req.name().trim();
        if (colors.existsByNameIgnoreCase(name)) {
            throw new BusinessException("Màu \"" + name + "\" đã tồn tại");
        }
        Color c = new Color();
        apply(c, req, name);
        return toResponse(colors.save(c), 0);
    }

    @Transactional
    public ColorResponse updateColor(Long id, ColorRequest req) {
        Color c = colors.findById(id).orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy màu #" + id));
        String name = req.name().trim();
        if (colors.existsByNameIgnoreCaseAndIdNot(name, id)) {
            throw new BusinessException("Màu \"" + name + "\" đã tồn tại");
        }
        apply(c, req, name);
        return toResponse(colors.save(c), toMap(colors.usageCounts()).getOrDefault(id, 0L));
    }

    @Transactional
    public void deleteColor(Long id) {
        Color c = colors.findById(id).orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy màu #" + id));
        if (colors.countVariants(id) > 0) {
            throw new BusinessException("Màu \"" + c.getName() + "\" đang được dùng, hãy tắt (ẩn) thay vì xóa");
        }
        colors.delete(c);
    }

    private void apply(Color c, ColorRequest req, String name) {
        c.setName(name);
        c.setHexCode(req.hexCode());
        if (req.active() != null) c.setActive(req.active());
    }

    private ColorResponse toResponse(Color c, long used) {
        return new ColorResponse(c.getId(), c.getName(), c.getHexCode(), c.isActive(), used);
    }

    // ---------- KÍCH CỠ ----------
    @Transactional(readOnly = true)
    public List<SizeResponse> listSizes() {
        Map<Long, Long> usage = toMap(sizes.usageCounts());
        return sizes.findAllByOrderBySortOrderAscIdAsc().stream()
                .map(s -> toResponse(s, usage.getOrDefault(s.getId(), 0L))).toList();
    }

    @Transactional
    public SizeResponse createSize(SizeRequest req) {
        String name = req.name().trim();
        if (sizes.existsByNameIgnoreCase(name)) {
            throw new BusinessException("Size \"" + name + "\" đã tồn tại");
        }
        Size s = new Size();
        apply(s, req, name);
        return toResponse(sizes.save(s), 0);
    }

    @Transactional
    public SizeResponse updateSize(Long id, SizeRequest req) {
        Size s = sizes.findById(id).orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy size #" + id));
        String name = req.name().trim();
        if (sizes.existsByNameIgnoreCaseAndIdNot(name, id)) {
            throw new BusinessException("Size \"" + name + "\" đã tồn tại");
        }
        apply(s, req, name);
        return toResponse(sizes.save(s), toMap(sizes.usageCounts()).getOrDefault(id, 0L));
    }

    @Transactional
    public void deleteSize(Long id) {
        Size s = sizes.findById(id).orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy size #" + id));
        if (sizes.countVariants(id) > 0) {
            throw new BusinessException("Size \"" + s.getName() + "\" đang được dùng, hãy tắt (ẩn) thay vì xóa");
        }
        sizes.delete(s);
    }

    private void apply(Size s, SizeRequest req, String name) {
        s.setName(name);
        if (req.sortOrder() != null) s.setSortOrder(req.sortOrder());
        if (req.active() != null) s.setActive(req.active());
    }

    private SizeResponse toResponse(Size s, long used) {
        return new SizeResponse(s.getId(), s.getName(), s.getSortOrder(), s.isActive(), used);
    }

    // ---------- LOẠI SẢN PHẨM ----------
    @Transactional(readOnly = true)
    public List<CategoryResponse> listCategories() {
        Map<Long, Long> usage = toMap(categories.usageCounts());
        return categories.findAll(Sort.by("name")).stream()
                .map(c -> toResponse(c, usage.getOrDefault(c.getId(), 0L))).toList();
    }

    @Transactional
    public CategoryResponse createCategory(CategoryRequest req) {
        String name = req.name().trim();
        if (categories.existsByNameIgnoreCase(name)) {
            throw new BusinessException("Loại \"" + name + "\" đã tồn tại");
        }
        Category c = new Category();
        c.setName(name);
        if (req.active() != null) c.setActive(req.active());
        return toResponse(categories.save(c), 0);
    }

    @Transactional
    public CategoryResponse updateCategory(Long id, CategoryRequest req) {
        Category c = categories.findById(id).orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy loại #" + id));
        String name = req.name().trim();
        if (categories.existsByNameIgnoreCaseAndIdNot(name, id)) {
            throw new BusinessException("Loại \"" + name + "\" đã tồn tại");
        }
        c.setName(name);
        if (req.active() != null) c.setActive(req.active());
        return toResponse(categories.save(c), toMap(categories.usageCounts()).getOrDefault(id, 0L));
    }

    @Transactional
    public void deleteCategory(Long id) {
        Category c = categories.findById(id).orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy loại #" + id));
        if (categories.countModels(id) > 0) {
            throw new BusinessException("Loại \"" + c.getName() + "\" đang có mẫu sử dụng, hãy tắt (ẩn) thay vì xóa");
        }
        categories.delete(c);
    }

    private CategoryResponse toResponse(Category c, long used) {
        return new CategoryResponse(c.getId(), c.getName(), c.isActive(), used);
    }
}