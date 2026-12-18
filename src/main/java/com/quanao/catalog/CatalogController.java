package com.quanao.catalog;

import jakarta.validation.Valid;
import com.quanao.catalog.CatalogDtos.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Controller = cửa vào của API. Chỉ nhận request, gọi Service, trả JSON. */
@RestController
@RequestMapping("/api/admin")
public class CatalogController {

    private final CatalogService service;

    public CatalogController(CatalogService service) {
        this.service = service;
    }

    @GetMapping("/colors")
    public List<ColorResponse> listColors() { return service.listColors(); }

    @PostMapping("/colors")
    @ResponseStatus(HttpStatus.CREATED)
    public ColorResponse createColor(@Valid @RequestBody ColorRequest req) { return service.createColor(req); }

    @PutMapping("/colors/{id}")
    public ColorResponse updateColor(@PathVariable Long id, @Valid @RequestBody ColorRequest req) {
        return service.updateColor(id, req);
    }

    @DeleteMapping("/colors/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteColor(@PathVariable Long id) { service.deleteColor(id); }

    @GetMapping("/sizes")
    public List<SizeResponse> listSizes() { return service.listSizes(); }

    @PostMapping("/sizes")
    @ResponseStatus(HttpStatus.CREATED)
    public SizeResponse createSize(@Valid @RequestBody SizeRequest req) { return service.createSize(req); }

    @PutMapping("/sizes/{id}")
    public SizeResponse updateSize(@PathVariable Long id, @Valid @RequestBody SizeRequest req) {
        return service.updateSize(id, req);
    }

    @DeleteMapping("/sizes/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteSize(@PathVariable Long id) { service.deleteSize(id); }

    @GetMapping("/categories")
    public List<CategoryResponse> listCategories() { return service.listCategories(); }

    @PostMapping("/categories")
    @ResponseStatus(HttpStatus.CREATED)
    public CategoryResponse createCategory(@Valid @RequestBody CategoryRequest req) {
        return service.createCategory(req);
    }

    @PutMapping("/categories/{id}")
    public CategoryResponse updateCategory(@PathVariable Long id, @Valid @RequestBody CategoryRequest req) {
        return service.updateCategory(id, req);
    }

    @DeleteMapping("/categories/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteCategory(@PathVariable Long id) { service.deleteCategory(id); }
}