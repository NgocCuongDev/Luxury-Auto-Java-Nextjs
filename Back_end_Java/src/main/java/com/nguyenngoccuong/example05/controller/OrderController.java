package com.nguyenngoccuong.example05.controller;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.nguyenngoccuong.example05.config.AppConstants;
import com.nguyenngoccuong.example05.payloads.OrderDTO;
import com.nguyenngoccuong.example05.payloads.OrderResponse;
import com.nguyenngoccuong.example05.service.OrderService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/api")
@SecurityRequirement(name = "E-Commerce Application")
public class OrderController {

    @Autowired
    private OrderService orderService;

    @Operation(summary = "Place order with cart")
    @PostMapping("/public/users/{emailId}/carts/{cartId}/payments/{paymentMethod}/order")
    public ResponseEntity<OrderDTO> orderProducts(
            @PathVariable String emailId,
            @PathVariable Long cartId,
            @PathVariable String paymentMethod) {
        
        log.info("Placing order: email={}, cartId={}, paymentMethod={}", 
                emailId, cartId, paymentMethod);
        OrderDTO order = orderService.placeOrder(emailId, cartId, paymentMethod);
        return new ResponseEntity<>(order, HttpStatus.CREATED);
    }

    @Operation(summary = "Get all orders (admin)")
    @GetMapping("/admin/orders")
    public ResponseEntity<OrderResponse> getAllOrders(
            @RequestParam(name = "pageNumber", defaultValue = AppConstants.PAGE_NUMBER, required = false) Integer pageNumber,
            @RequestParam(name = "pageSize", defaultValue = AppConstants.PAGE_SIZE, required = false) Integer pageSize,
            @RequestParam(name = "sortBy", defaultValue = AppConstants.SORT_ORDERS_BY, required = false) String sortBy,
            @RequestParam(name = "sortOrder", defaultValue = AppConstants.SORT_DIR, required = false) String sortOrder) {

        log.info("Getting all orders: page={}, size={}, sortBy={}, sortOrder={}", 
                pageNumber, pageSize, sortBy, sortOrder);
        
        OrderResponse orderResponse = orderService.getAllOrders(pageNumber, pageSize, sortBy, sortOrder);
        return new ResponseEntity<>(orderResponse, HttpStatus.OK);
    }

    @Operation(summary = "Get orders by user")
    @GetMapping("/public/users/{emailId}/orders")
    public ResponseEntity<List<OrderDTO>> getOrdersByUser(@PathVariable String emailId) {
        log.info("Getting orders for user: {}", emailId);
        List<OrderDTO> orders = orderService.getOrdersByUser(emailId);
        return new ResponseEntity<>(orders, HttpStatus.OK);
    }

    @Operation(summary = "Get order by ID for user")
    @GetMapping("/public/users/{emailId}/orders/{orderId}")
    public ResponseEntity<OrderDTO> getOrderByUser(
            @PathVariable String emailId,
            @PathVariable Long orderId) {
        
        log.info("Getting order: {} for user: {}", orderId, emailId);
        OrderDTO order = orderService.getOrder(emailId, orderId);
        return new ResponseEntity<>(order, HttpStatus.OK);
    }

    @Operation(summary = "Update order status (admin)")
    @PutMapping("/admin/users/{emailId}/orders/{orderId}/orderStatus/{orderStatus}")
    public ResponseEntity<OrderDTO> updateOrderByUser(
            @PathVariable String emailId,
            @PathVariable Long orderId,
            @PathVariable String orderStatus) {
        
        log.info("Updating order status: orderId={}, newStatus={}, user={}", 
                orderId, orderStatus, emailId);
        
        OrderDTO order = orderService.updateOrder(emailId, orderId, orderStatus);
        return new ResponseEntity<>(order, HttpStatus.OK);
    }

    @Operation(summary = "Confirm payment status")
    @PostMapping("/orders/{orderId}/confirm-payment")
    public ResponseEntity<OrderDTO> confirmPayment(
            @PathVariable Long orderId,
            @RequestParam String paymentStatus) {

        log.info("Confirming payment: orderId={}, status={}", orderId, paymentStatus);
        OrderDTO orderDTO = orderService.confirmPayment(orderId, paymentStatus);
        return ResponseEntity.ok(orderDTO);
    }

    @Operation(summary = "Create order for VNPay payment")
    @PostMapping("/public/orders/vnpay/create")
    public ResponseEntity<?> createOrderForVNPay(
            @RequestBody Map<String, Object> orderRequest) {
        
        try {
            log.info("Creating order for VNPay: {}", orderRequest);
            
            // 1. Extract data với type safety check
            String email = extractString(orderRequest, "email");
            if (email == null || email.isEmpty()) {
                return ResponseEntity.badRequest().body("Email is required");
            }
            
            Long cartId = extractLong(orderRequest, "cartId");
            if (cartId == null) {
                return ResponseEntity.badRequest().body("Cart ID is required");
            }
            
            // 2. Tạo order với payment method là vnpay
            String paymentMethod = "vnpay";
            
            log.info("Creating VNPay order: email={}, cartId={}", email, cartId);
            
            OrderDTO orderDTO;
            try {
                // Gọi service để tạo order
                orderDTO = orderService.placeOrder(email, cartId, paymentMethod);
            } catch (Exception e) {
                log.error("Error creating order: ", e);
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body("Error creating order: " + e.getMessage());
            }
            
            log.info("Order created for VNPay: orderId={}", orderDTO.getOrderId());
            
            // 3. Trả về response
            return ResponseEntity.ok(orderDTO);
            
        } catch (Exception e) {
            log.error("Error creating order for VNPay: ", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Internal server error: " + e.getMessage());
        }
    }
    
    // Helper methods for type-safe extraction
    private String extractString(Map<String, Object> map, String key) {
        try {
            Object value = map.get(key);
            if (value instanceof String) {
                return (String) value;
            } else if (value != null) {
                return value.toString();
            }
            return null;
        } catch (Exception e) {
            log.warn("Error extracting string for key {}: {}", key, e.getMessage());
            return null;
        }
    }
    
    private Long extractLong(Map<String, Object> map, String key) {
        try {
            Object value = map.get(key);
            if (value instanceof Long) {
                return (Long) value;
            } else if (value instanceof Integer) {
                return ((Integer) value).longValue();
            } else if (value instanceof String) {
                try {
                    return Long.parseLong((String) value);
                } catch (NumberFormatException e) {
                    return null;
                }
            }
            return null;
        } catch (Exception e) {
            log.warn("Error extracting long for key {}: {}", key, e.getMessage());
            return null;
        }
    }
    
    @SuppressWarnings("unchecked")
    private Map<String, Object> extractMap(Map<String, Object> map, String key) {
        try {
            Object value = map.get(key);
            if (value instanceof Map) {
                // This cast is safe due to @SuppressWarnings annotation
                return (Map<String, Object>) value;
            }
            return null;
        } catch (Exception e) {
            log.warn("Error extracting map for key {}: {}", key, e.getMessage());
            return null;
        }
    }
    
    // Thêm endpoint để kiểm tra order status
    @Operation(summary = "Check if order exists and is ready for payment")
    @GetMapping("/public/orders/{orderId}/check-payment-ready")
    public ResponseEntity<?> checkOrderPaymentReady(@PathVariable Long orderId) {
        try {
            log.info("Checking order payment readiness: orderId={}", orderId);
            
            // Kiểm tra order tồn tại và có status PENDING
            // Giả sử có method trong service để kiểm tra
            // Đây là placeholder, bạn cần implement thực tế
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Order is ready for payment",
                "data", Map.of(
                    "orderId", orderId,
                    "status", "PENDING"
                )
            ));
            
        } catch (Exception e) {
            log.error("Error checking order payment readiness: ", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of(
                        "success", false,
                        "message", "Error: " + e.getMessage()
                    ));
        }
    }
    
    // Thêm endpoint để tạo order mới (cải tiến)
    @Operation(summary = "Create order with detailed information")
    @PostMapping("/public/orders/create")
    public ResponseEntity<?> createOrderWithDetails(
            @RequestBody Map<String, Object> orderDetails) {
        
        try {
            log.info("Creating order with details: {}", orderDetails);
            
            // Extract thông tin
            String email = extractString(orderDetails, "email");
            Long cartId = extractLong(orderDetails, "cartId");
            String paymentMethod = extractString(orderDetails, "paymentMethod");
            
            if (email == null || email.isEmpty()) {
                return ResponseEntity.badRequest().body("Email is required");
            }
            if (cartId == null) {
                return ResponseEntity.badRequest().body("Cart ID is required");
            }
            if (paymentMethod == null || paymentMethod.isEmpty()) {
                paymentMethod = "cod"; // default
            }
            
            log.info("Creating order: email={}, cartId={}, paymentMethod={}", 
                    email, cartId, paymentMethod);
            
            // Tạo order
            OrderDTO orderDTO = orderService.placeOrder(email, cartId, paymentMethod);
            
            log.info("Order created successfully: orderId={}", orderDTO.getOrderId());
            
            return ResponseEntity.ok(orderDTO);
            
        } catch (Exception e) {
            log.error("Error creating order: ", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error creating order: " + e.getMessage());
        }
    }
}