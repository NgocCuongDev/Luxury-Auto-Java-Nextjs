package com.nguyenngoccuong.example05.payloads;

import java.util.ArrayList;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CartDTO {
    
    // ID của giỏ hàng
    private Long cartId;
    
    // Tổng giá trị giỏ hàng, mặc định là 0.0
    private Double totalPrice = 0.0;
    
    // Danh sách sản phẩm trong giỏ hàng, khởi tạo mặc định là ArrayList rỗng
    private List<ProductDTO> products = new ArrayList<>();
}