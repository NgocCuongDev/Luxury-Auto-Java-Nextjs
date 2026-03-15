package com.nguyenngoccuong.example05.service.impl;

import java.util.List;
import java.util.stream.Collectors;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.nguyenngoccuong.example05.entity.Cart;
import com.nguyenngoccuong.example05.entity.CartItem;
import com.nguyenngoccuong.example05.entity.Product;
import com.nguyenngoccuong.example05.exceptions.APIException;
import com.nguyenngoccuong.example05.exceptions.ResourceNotFoundException;
import com.nguyenngoccuong.example05.payloads.CartDTO;
import com.nguyenngoccuong.example05.payloads.ProductDTO;
import com.nguyenngoccuong.example05.repository.CartItemRepo;
import com.nguyenngoccuong.example05.repository.CartRepo;
import com.nguyenngoccuong.example05.repository.ProductRepo;
import com.nguyenngoccuong.example05.service.CartService;

import jakarta.transaction.Transactional;

@Transactional
@Service
public class CartServiceImpl implements CartService {

    @Autowired
    private CartRepo cartRepo;

    @Autowired
    private ProductRepo productRepo;

    @Autowired
    private CartItemRepo cartItemRepo;

    @Autowired
    private ModelMapper modelMapper;

    @Override
    public CartDTO addProductToCart(long cartId, long productId, Integer quantity) {
        Cart cart = cartRepo.findById(cartId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart", "cartId", cartId));

        Product product = productRepo.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "productId", productId));

        CartItem cartItem = cartItemRepo.findCartItemByProductIdAndCartId(cartId, productId);

        // Nếu sản phẩm đã có trong giỏ, throw exception (giữ nguyên logic cũ)
        if (cartItem != null) {
            throw new APIException("Product " + product.getProductName() + " already exists in the cart");
        }

        if (product.getQuantity() == 0) {
            throw new APIException(product.getProductName() + " is not available");
        }

        if (product.getQuantity() < quantity) {
            throw new APIException("Please, make an order of the " + product.getProductName()
                    + " less than or equal to the quantity " + product.getQuantity() + ".");
        }

        CartItem newCartItem = new CartItem();
        newCartItem.setProduct(product);
        newCartItem.setCart(cart);
        newCartItem.setQuantity(quantity);
        newCartItem.setDiscount(product.getDiscount());
        newCartItem.setProductPrice(product.getSpecialPrice());

        cartItemRepo.save(newCartItem);

        product.setQuantity(product.getQuantity() - quantity);
        cart.setTotalPrice(cart.getTotalPrice() + (product.getSpecialPrice() * quantity));

        // Lưu các thay đổi
        cartRepo.save(cart);
        productRepo.save(product);

        return getCartDTO(cart);
    }

    @Override
    public CartDTO addOrUpdateProductToCart(long cartId, long productId, Integer quantity) {
        Cart cart = cartRepo.findById(cartId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart", "cartId", cartId));

        Product product = productRepo.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "productId", productId));

        CartItem cartItem = cartItemRepo.findCartItemByProductIdAndCartId(cartId, productId);

        // Nếu sản phẩm đã có trong giỏ
        if (cartItem != null) {
            int newQuantity = cartItem.getQuantity() + quantity;
            
            // Kiểm tra tồn kho
            if (product.getQuantity() < quantity) {
                throw new APIException("Not enough stock for " + product.getProductName() 
                    + ". Available: " + product.getQuantity());
            }
            
            // Tính toán thay đổi giá
            double priceChange = product.getSpecialPrice() * quantity;
            
            // Cập nhật số lượng
            cartItem.setQuantity(newQuantity);
            cartItem.setProductPrice(product.getSpecialPrice());
            cartItem.setDiscount(product.getDiscount());
            
            // Cập nhật tổng giá và số lượng tồn kho
            cart.setTotalPrice(cart.getTotalPrice() + priceChange);
            product.setQuantity(product.getQuantity() - quantity);
            
            // Lưu các thay đổi
            cartItemRepo.save(cartItem);
            cartRepo.save(cart);
            productRepo.save(product);
        } else {
            // Nếu sản phẩm chưa có trong giỏ, sử dụng logic addProductToCart
            if (product.getQuantity() == 0) {
                throw new APIException(product.getProductName() + " is not available");
            }

            if (product.getQuantity() < quantity) {
                throw new APIException("Please, make an order of the " + product.getProductName()
                        + " less than or equal to the quantity " + product.getQuantity() + ".");
            }

            CartItem newCartItem = new CartItem();
            newCartItem.setProduct(product);
            newCartItem.setCart(cart);
            newCartItem.setQuantity(quantity);
            newCartItem.setDiscount(product.getDiscount());
            newCartItem.setProductPrice(product.getSpecialPrice());

            cartItemRepo.save(newCartItem);

            product.setQuantity(product.getQuantity() - quantity);
            cart.setTotalPrice(cart.getTotalPrice() + (product.getSpecialPrice() * quantity));

            cartRepo.save(cart);
            productRepo.save(product);
        }

        return getCartDTO(cart);
    }

    @Override
    public List<CartDTO> getAllCarts() {
        List<Cart> carts = cartRepo.findAll();

        if (carts.size() == 0) {
            throw new APIException("No cart exists");
        }

        List<CartDTO> cartDTOs = carts.stream().map(cart -> {
            CartDTO cartDTO = modelMapper.map(cart, CartDTO.class);
            List<ProductDTO> products = cart.getCartItems().stream()
                    .map(p -> {
                        ProductDTO productDTO = modelMapper.map(p.getProduct(), ProductDTO.class);
                        productDTO.setInCartQuantity(p.getQuantity()); // Sử dụng setInCartQuantity
                        return productDTO;
                    })
                    .collect(Collectors.toList());
            cartDTO.setProducts(products);
            return cartDTO;
        }).collect(Collectors.toList());

        return cartDTOs;
    }

    @Override
    public CartDTO getCart(String emailId, Long cartId) {
        Cart cart = cartRepo.findCartByEmailAndCartId(emailId, cartId);

        if (cart == null) {
            throw new ResourceNotFoundException("Cart", "cartId", cartId);
        }

        CartDTO cartDTO = modelMapper.map(cart, CartDTO.class);
        List<ProductDTO> products = cart.getCartItems().stream()
                .map(p -> {
                    ProductDTO productDTO = modelMapper.map(p.getProduct(), ProductDTO.class);
                    productDTO.setInCartQuantity(p.getQuantity());
                    return productDTO;
                })
                .collect(Collectors.toList());

        cartDTO.setProducts(products);
        return cartDTO;
    }

    @Override
    public CartDTO updateProductQuantityInCart(long cartId, Long productId, Integer quantity) {
        Cart cart = cartRepo.findById(cartId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart", "cartId", cartId));

        Product product = productRepo.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "productId", productId));

        CartItem cartItem = cartItemRepo.findCartItemByProductIdAndCartId(cartId, productId);

        if (cartItem == null) {
            throw new APIException("Product " + product.getProductName() + " not available in the cart!!!");
        }

        // Kiểm tra tồn kho cho số lượng mới
        int quantityDifference = quantity - cartItem.getQuantity();
        
        if (quantityDifference > product.getQuantity()) {
            throw new APIException("Not enough stock for " + product.getProductName() 
                + ". Available: " + product.getQuantity());
        }

        // Tính toán thay đổi giá
        double oldItemPrice = cartItem.getProductPrice() * cartItem.getQuantity();
        double newItemPrice = product.getSpecialPrice() * quantity;
        
        // Cập nhật tổng giá giỏ hàng
        cart.setTotalPrice(cart.getTotalPrice() - oldItemPrice + newItemPrice);
        
        // Cập nhật số lượng tồn kho
        product.setQuantity(product.getQuantity() - quantityDifference);
        
        // Cập nhật cart item
        cartItem.setProductPrice(product.getSpecialPrice());
        cartItem.setQuantity(quantity);
        cartItem.setDiscount(product.getDiscount());
        
        // Lưu các thay đổi
        cartItemRepo.save(cartItem);
        cartRepo.save(cart);
        productRepo.save(product);

        return getCartDTO(cart);
    }

    @Override
    public void updateProductInCarts(long cartId, Long productId) {
        Cart cart = cartRepo.findById(cartId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart", "cartId", cartId));

        Product product = productRepo.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "productId", productId));

        CartItem cartItem = cartItemRepo.findCartItemByProductIdAndCartId(cartId, productId);

        if (cartItem == null) {
            throw new APIException("Product " + product.getProductName() + " not available in the cart!!");
        }

        double cartPrice = cart.getTotalPrice() - (cartItem.getProductPrice() * cartItem.getQuantity());
        cartItem.setProductPrice(product.getSpecialPrice());
        cart.setTotalPrice(cartPrice + (cartItem.getProductPrice() * cartItem.getQuantity()));

        cartItemRepo.save(cartItem);
        cartRepo.save(cart);
    }

    @Override
    public String deleteProductFromCart(long cartId, Long productId) {
        Cart cart = cartRepo.findById(cartId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart", "cartId", cartId));

        CartItem cartItem = cartItemRepo.findCartItemByProductIdAndCartId(cartId, productId);

        if (cartItem == null) {
            throw new ResourceNotFoundException("Product", "productId", productId);
        }

        cart.setTotalPrice(cart.getTotalPrice() - (cartItem.getProductPrice() * cartItem.getQuantity()));

        Product product = cartItem.getProduct();
        product.setQuantity(product.getQuantity() + cartItem.getQuantity());

        cartItemRepo.deleteCartItemByProductIdAndCartId(cartId, productId);
        
        cartRepo.save(cart);
        productRepo.save(product);

        return "Product " + cartItem.getProduct().getProductName() + " removed from the cart !!!";
    }
    
    // Helper method để tạo CartDTO với thông tin đầy đủ
    private CartDTO getCartDTO(Cart cart) {
        CartDTO cartDTO = modelMapper.map(cart, CartDTO.class);
        
        List<ProductDTO> productDTOs = cart.getCartItems().stream()
                .map(p -> {
                    ProductDTO productDTO = modelMapper.map(p.getProduct(), ProductDTO.class);
                    productDTO.setInCartQuantity(p.getQuantity()); // Thêm số lượng trong giỏ
                    return productDTO;
                })
                .collect(Collectors.toList());

        cartDTO.setProducts(productDTOs);
        return cartDTO;
    }
}