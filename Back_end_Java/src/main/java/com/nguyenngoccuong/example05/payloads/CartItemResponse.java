package com.nguyenngoccuong.example05.payloads;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CartItemResponse {
    private Long cartItemId;
    private Long productId;
    private String productName;
    private String productImage;
    private Integer quantity;        // Số lượng trong giỏ
    private Double productPrice;
    private Double discount;
    private Double subtotal;
    
    // Constructor tiện ích
    public CartItemResponse(Long cartItemId, Long productId, String productName, 
                           Integer quantity, Double productPrice, Double discount) {
        this.cartItemId = cartItemId;
        this.productId = productId;
        this.productName = productName;
        this.quantity = quantity;
        this.productPrice = productPrice;
        this.discount = discount;
        this.subtotal = productPrice * quantity;
    }
}