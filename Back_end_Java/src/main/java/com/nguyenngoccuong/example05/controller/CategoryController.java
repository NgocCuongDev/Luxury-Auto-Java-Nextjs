package com.nguyenngoccuong.example05.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.nguyenngoccuong.example05.config.AppConstants;
import com.nguyenngoccuong.example05.entity.Category;
import com.nguyenngoccuong.example05.payloads.CategoryDTO;
import com.nguyenngoccuong.example05.payloads.CategoryResponse;
import com.nguyenngoccuong.example05.service.CategoryService;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api")
@SecurityRequirement(name = "E-Commerce Application")
@CrossOrigin(origins = "*") // Hoặc có thể chỉ định cụ thể: "http://localhost:5173"
public class CategoryController {

    @Autowired
    private CategoryService categoryService;

    // Tạo category mới (chỉ admin)
    @PostMapping("/admin/categories")
    public ResponseEntity<CategoryDTO> createCategory(@Valid @RequestBody Category category) {
        CategoryDTO savedCategoryDTO = categoryService.createCategory(category);
        return new ResponseEntity<>(savedCategoryDTO, HttpStatus.CREATED);
    }

    // Lấy danh sách categories (public)
    @GetMapping("/public/categories")
    public ResponseEntity<CategoryResponse> getCategories(
            @RequestParam(name = "pageNumber", defaultValue = AppConstants.PAGE_NUMBER, required = false) Integer pageNumber,
            @RequestParam(name = "pageSize", defaultValue = AppConstants.PAGE_SIZE, required = false) Integer pageSize,
            @RequestParam(name = "sortBy", defaultValue = AppConstants.SORT_CATEGORIES_BY, required = false) String sortBy,
            @RequestParam(name = "sortOrder", defaultValue = AppConstants.SORT_DIR, required = false) String sortOrder) {

        // Xử lý pageNumber (thường bắt đầu từ 0 trong Spring Data JPA)
        int adjustedPageNumber = pageNumber;
        if (pageNumber > 0) {
            adjustedPageNumber = pageNumber - 1; // Chuyển từ 1-based sang 0-based
        }

        // Xử lý sortBy đặc biệt (nếu cần)
        String adjustedSortBy = "id".equals(sortBy) ? "categoryId" : sortBy;

        CategoryResponse categoryResponse = categoryService.getCategories(
                adjustedPageNumber,
                pageSize,
                adjustedSortBy,
                sortOrder);

        return new ResponseEntity<>(categoryResponse, HttpStatus.OK);
    }

    // Lấy một category theo ID (public)
    @GetMapping("/public/categories/{categoryId}")
    public ResponseEntity<CategoryDTO> getOneCategory(@PathVariable Long categoryId) {
        CategoryDTO categoryDTO = categoryService.getCategoryById(categoryId);
        return new ResponseEntity<>(categoryDTO, HttpStatus.OK);
    }

    @GetMapping("/public/categories/keyword/{keyword}")
    public ResponseEntity<CategoryResponse> getCategoriesByKeyword(@PathVariable String keyword,
            @RequestParam(name = "pageNumber", defaultValue = AppConstants.PAGE_NUMBER, required = false) Integer pageNumber,
            @RequestParam(name = "pageSize", defaultValue = AppConstants.PAGE_SIZE, required = false) Integer pageSize,
            @RequestParam(name = "sortBy", defaultValue = AppConstants.SORT_CATEGORIES_BY, required = false) String sortBy,
            @RequestParam(name = "sortOrder", defaultValue = AppConstants.SORT_DIR, required = false) String sortOrder) {

        int adjustedPageNumber = pageNumber;
        if (pageNumber > 0) {
            adjustedPageNumber = pageNumber - 1;
        }

        String adjustedSortBy = "id".equals(sortBy) ? "categoryId" : sortBy;

        CategoryResponse categoryResponse = categoryService.searchCategoriesByKeyword(
                keyword,
                adjustedPageNumber,
                pageSize,
                adjustedSortBy,
                sortOrder);

        return new ResponseEntity<>(categoryResponse, HttpStatus.OK);
    }

    // Cập nhật category (chỉ admin)
    @PutMapping("/admin/categories/{categoryId}")
    public ResponseEntity<CategoryDTO> updateCategory(
            @Valid @RequestBody Category category,
            @PathVariable Long categoryId) {
        CategoryDTO updatedCategoryDTO = categoryService.updateCategory(category, categoryId);
        return new ResponseEntity<>(updatedCategoryDTO, HttpStatus.OK);
    }

    // Xóa category (chỉ admin)
    @DeleteMapping("/admin/categories/{categoryId}")
    public ResponseEntity<String> deleteCategory(@PathVariable Long categoryId) {
        String status = categoryService.deleteCategory(categoryId);
        return new ResponseEntity<>(status, HttpStatus.OK);
    }
}