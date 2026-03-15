package com.nguyenngoccuong.example05.payloads;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CartItemDTO {
    
    // ID của mục trong giỏ hàng
    private Long cartItemId;
    
    // Thông tin giỏ hàng chứa mục này
    private CartDTO cart;
    
    // Thông tin sản phẩm
    private ProductDTO product;
    
    // Số lượng sản phẩm
    private Integer quantity;
    
    // Mức giảm giá (có thể tính theo % hoặc số tiền)
    private double discount;
    
    // Giá sản phẩm tại thời điểm thêm vào giỏ
    private double productPrice;
}
