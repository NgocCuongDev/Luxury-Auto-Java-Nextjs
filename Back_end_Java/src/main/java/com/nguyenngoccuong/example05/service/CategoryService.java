package com.nguyenngoccuong.example05.service;

import com.nguyenngoccuong.example05.entity.Category;
import com.nguyenngoccuong.example05.payloads.CategoryDTO;
import com.nguyenngoccuong.example05.payloads.CategoryResponse;

public interface CategoryService {

    CategoryDTO createCategory(Category category);

    CategoryResponse getCategories(Integer pageNumber, Integer pageSize, String sortBy, String sortOrder);

    CategoryDTO updateCategory(Category category, Long categoryId);

    String deleteCategory(Long categoryId);

    CategoryDTO getCategoryById(Long categoryId);

    CategoryResponse searchCategoriesByKeyword(String keyword, Integer pageNumber, Integer pageSize, String sortBy,
            String sortOrder);
}