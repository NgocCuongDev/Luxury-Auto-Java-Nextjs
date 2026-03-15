package com.nguyenngoccuong.example05.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.nguyenngoccuong.example05.entity.CartItem;
import com.nguyenngoccuong.example05.payloads.CartDTO;
import com.nguyenngoccuong.example05.payloads.CartItemResponse;
import com.nguyenngoccuong.example05.repository.CartItemRepo;
import com.nguyenngoccuong.example05.service.CartService;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;

@RestController
@RequestMapping("/api")
@SecurityRequirement(name = "E-Commerce Application")
@CrossOrigin(origins = "*")
public class CartController {

    @Autowired
    private CartService cartService;
    
    @Autowired
    private CartItemRepo cartItemRepo;
    
    @Autowired
    private ModelMapper modelMapper;

    @PostMapping("/public/carts/{cartId}/products/{productId}/quantity/{quantity}")
    public ResponseEntity<CartDTO> addProductToCart(@PathVariable Long cartId, 
                                                   @PathVariable Long productId, 
                                                   @PathVariable Integer quantity) {
        CartDTO cartDTO = cartService.addProductToCart(cartId, productId, quantity);
        return new ResponseEntity<>(cartDTO, HttpStatus.CREATED);
    }

    @PostMapping("/public/carts/{cartId}/products/{productId}/add/{quantity}")
    public ResponseEntity<CartDTO> addOrUpdateProductInCart(@PathVariable Long cartId, 
                                                           @PathVariable Long productId, 
                                                           @PathVariable Integer quantity) {
        CartDTO cartDTO = cartService.addOrUpdateProductToCart(cartId, productId, quantity);
        return new ResponseEntity<>(cartDTO, HttpStatus.OK);
    }

    @GetMapping("/admin/carts")
    public ResponseEntity<Map<String, List<CartDTO>>> getAllCarts() {
        List<CartDTO> cartDTOs = cartService.getAllCarts();
        
        Map<String, List<CartDTO>> response = new HashMap<>();
        response.put("content", cartDTOs);
        
        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    @GetMapping("/public/users/{emailId}/carts/{cartId}")
    public ResponseEntity<CartDTO> getCartById(@PathVariable String emailId, 
                                              @PathVariable Long cartId) {
        CartDTO cartDTO = cartService.getCart(emailId, cartId);
        return new ResponseEntity<>(cartDTO, HttpStatus.OK);
    }

    @PutMapping("/public/carts/{cartId}/products/{productId}/quantity/{quantity}")
    public ResponseEntity<CartDTO> updateCartProduct(@PathVariable Long cartId, 
                                                    @PathVariable Long productId, 
                                                    @PathVariable Integer quantity) {
        CartDTO cartDTO = cartService.updateProductQuantityInCart(cartId, productId, quantity);
        return new ResponseEntity<>(cartDTO, HttpStatus.OK);
    }

    @DeleteMapping("/public/carts/{cartId}/products/{productId}")
    public ResponseEntity<String> deleteProductFromCart(@PathVariable Long cartId, 
                                                       @PathVariable Long productId) {
        String status = cartService.deleteProductFromCart(cartId, productId);
        return new ResponseEntity<>(status, HttpStatus.OK);
    }
    
    // ✅ API mới: Lấy tất cả cart items của một giỏ hàng
    @GetMapping("/public/carts/{cartId}/items")
    public ResponseEntity<List<CartItemResponse>> getCartItems(@PathVariable Long cartId) {
        // Lấy cart items từ repository
        List<CartItem> cartItems = cartItemRepo.findByCartId(cartId);
        
        // Map sang CartItemResponse
        List<CartItemResponse> responses = cartItems.stream()
            .map(item -> new CartItemResponse(
                item.getCartItemId(),
                item.getProduct().getProductId(),
                item.getProduct().getProductName(),
                item.getQuantity(),
                item.getProductPrice(),
                item.getDiscount()
            ))
            .collect(Collectors.toList());
        
        return ResponseEntity.ok(responses);
    }
    
    // ✅ API mới: Lấy số lượng cụ thể của một sản phẩm trong giỏ
    @GetMapping("/public/carts/{cartId}/products/{productId}/quantity")
    public ResponseEntity<Map<String, Integer>> getProductQuantityInCart(
            @PathVariable Long cartId, 
            @PathVariable Long productId) {
        
        CartItem cartItem = cartItemRepo.findCartItemByProductIdAndCartId(cartId, productId);
        
        Map<String, Integer> response = new HashMap<>();
        
        if (cartItem == null) {
            response.put("quantity", 0); // Sản phẩm chưa có trong giỏ
        } else {
            response.put("quantity", cartItem.getQuantity()); // Trả về số lượng
        }
        
        return ResponseEntity.ok(response);
    }
    
    // ✅ API mới: Lấy tổng số lượng sản phẩm trong giỏ
    @GetMapping("/public/carts/{cartId}/total-items")
    public ResponseEntity<Map<String, Integer>> getTotalItemsInCart(@PathVariable Long cartId) {
        Integer totalItems = cartItemRepo.getTotalItemsInCart(cartId);
        
        Map<String, Integer> response = new HashMap<>();
        response.put("totalItems", totalItems != null ? totalItems : 0);
        
        return ResponseEntity.ok(response);
    }
    
    // ✅ API mới: Xóa toàn bộ giỏ hàng
    @DeleteMapping("/public/carts/{cartId}/clear")
    public ResponseEntity<Map<String, String>> clearCart(@PathVariable Long cartId) {
        cartItemRepo.deleteByCartId(cartId);
        
        Map<String, String> response = new HashMap<>();
        response.put("message", "Cart cleared successfully");
        response.put("cartId", cartId.toString());
        
        return ResponseEntity.ok(response);
    }
}