package com.nguyenngoccuong.example05.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.transaction.annotation.Transactional;

import com.nguyenngoccuong.example05.entity.CartItem;
import com.nguyenngoccuong.example05.entity.Product;

public interface CartItemRepo extends JpaRepository<CartItem, Long> {

    @Query("SELECT ci.product FROM CartItem ci WHERE ci.product.id = ?1")
    Product findProductById(long productId);

    @Query("SELECT ci FROM CartItem ci WHERE ci.cart.id = ?1 AND ci.product.id = ?2")
    CartItem findCartItemByProductIdAndCartId(long cartId, Long productId);

    // ✅ Thêm method này: Tìm tất cả cart items của một giỏ hàng
    @Query("SELECT ci FROM CartItem ci WHERE ci.cart.cartId = ?1")
    List<CartItem> findByCartId(Long cartId);
    
    // ✅ Thêm method này: Tìm cart item cụ thể
    @Query("SELECT ci FROM CartItem ci WHERE ci.cart.cartId = ?1 AND ci.product.productId = ?2")
    CartItem findByCartIdAndProductId(Long cartId, Long productId);
    
    // ✅ Thêm method này: Đếm tổng số lượng sản phẩm trong giỏ
    @Query("SELECT SUM(ci.quantity) FROM CartItem ci WHERE ci.cart.cartId = ?1")
    Integer getTotalItemsInCart(Long cartId);
    
    // ✅ Thêm method này: Xóa tất cả cart items của một giỏ hàng
    @Modifying
    @Transactional
    @Query("DELETE FROM CartItem ci WHERE ci.cart.cartId = ?1")
    void deleteByCartId(Long cartId);

    @Modifying
    @Transactional
    @Query("DELETE FROM CartItem ci WHERE ci.cart.id = ?1 AND ci.product.id = ?2")
    void deleteCartItemByProductIdAndCartId(long cartId, Long productId);
}