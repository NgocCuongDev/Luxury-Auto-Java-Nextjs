package com.nguyenngoccuong.example05.service;

import java.io.FileNotFoundException;
import java.io.IOException;
import java.io.InputStream;

import org.springframework.web.multipart.MultipartFile;

import com.nguyenngoccuong.example05.entity.Product;
import com.nguyenngoccuong.example05.payloads.ProductDTO;
import com.nguyenngoccuong.example05.payloads.ProductResponse;

public interface ProductService {

    ProductDTO addProduct(long categoryId, Product product);

    ProductResponse getAllProducts(Integer pageNumber, Integer pageSize, String sortBy, String sortOrder);

    ProductResponse searchByCategory(long categoryId, Integer pageNumber, Integer pageSize, String sortBy, String sortOrder);

    ProductDTO updateProduct(long productId, Product product);

    ProductDTO updateProductImage(long productId, MultipartFile image) throws IOException;
    
    InputStream getProductImage(String fileName) throws FileNotFoundException;

    // Sửa: Thêm tham số categoryId
    ProductResponse searchProductByKeyword(String keyword, Long categoryId, Integer pageNumber, Integer pageSize, String sortBy, String sortOrder);

    String deleteProduct(long productId);

    // Sửa: Sử dụng long thay vì Long
    ProductDTO getProductById(long productId);
}