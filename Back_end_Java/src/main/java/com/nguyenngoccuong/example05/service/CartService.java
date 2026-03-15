package com.nguyenngoccuong.example05.service;

import java.util.List;
import com.nguyenngoccuong.example05.payloads.CartDTO;

public interface CartService {

    CartDTO addProductToCart(long cartId, long productId, Integer quantity);
    
    CartDTO addOrUpdateProductToCart(long cartId, long productId, Integer quantity);

    List<CartDTO> getAllCarts();

    CartDTO getCart(String emailId, Long cartId);

    CartDTO updateProductQuantityInCart(long cartId, Long productId, Integer quantity);

    void updateProductInCarts(long cartId, Long productId);

    String deleteProductFromCart(long cartId, Long productId);
}