package com.nguyenngoccuong.example05.service.impl;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import com.nguyenngoccuong.example05.entity.Cart;
import com.nguyenngoccuong.example05.entity.CartItem;
import com.nguyenngoccuong.example05.entity.Order;
import com.nguyenngoccuong.example05.entity.OrderItem;
import com.nguyenngoccuong.example05.entity.Payment;
import com.nguyenngoccuong.example05.entity.Product;
import com.nguyenngoccuong.example05.exceptions.APIException;
import com.nguyenngoccuong.example05.exceptions.ResourceNotFoundException;
import com.nguyenngoccuong.example05.payloads.OrderDTO;
import com.nguyenngoccuong.example05.payloads.OrderItemDTO;
import com.nguyenngoccuong.example05.payloads.OrderResponse;
import com.nguyenngoccuong.example05.repository.CartItemRepo;
import com.nguyenngoccuong.example05.repository.CartRepo;
import com.nguyenngoccuong.example05.repository.OrderItemRepo;
import com.nguyenngoccuong.example05.repository.OrderRepo;
import com.nguyenngoccuong.example05.repository.PaymentRepo;
import com.nguyenngoccuong.example05.repository.ProductRepo;
import com.nguyenngoccuong.example05.repository.UserRepo;
import com.nguyenngoccuong.example05.service.CartService;
import com.nguyenngoccuong.example05.service.OrderService;
import com.nguyenngoccuong.example05.service.UserService;

import jakarta.transaction.Transactional;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Transactional
@Service
public class OrderServiceImpl implements OrderService {

    @Autowired
    private UserRepo userRepo;

    @Autowired
    private CartRepo cartRepo;

    @Autowired
    private OrderRepo orderRepo;

    @Autowired
    private PaymentRepo paymentRepo;

    @Autowired
    private OrderItemRepo orderItemRepo;

    @Autowired
    private CartItemRepo cartItemRepo; // ✅ Sử dụng CartItemRepo trực tiếp

    @Autowired
    private ProductRepo productRepo;

    @Autowired
    private UserService userService;

    @Autowired
    private CartService cartService;

    @Autowired
    private ModelMapper modelMapper;

    @Override
    public OrderDTO placeOrder(String emailId, Long cartId, String paymentMethod) {
        log.info("=== START PLACE ORDER ===");
        log.info("Email: {}, CartId: {}, PaymentMethod: {}", emailId, cartId, paymentMethod);

        try {
            // 1. Tìm cart
            Cart cart = cartRepo.findCartByEmailAndCartId(emailId, cartId);
            if (cart == null) {
                log.error("Cart not found for email: {}, cartId: {}", emailId, cartId);
                throw new ResourceNotFoundException("Cart", "cartId", cartId);
            }

            // 2. Lấy cart items
            List<CartItem> cartItems = cart.getCartItems();
            log.info("Cart items count: {}", cartItems.size());

            if (cartItems.isEmpty()) {
                throw new APIException("Cart is empty");
            }

            // 3. Tính tổng tiền
            double totalAmount = 0.0;
            for (CartItem cartItem : cartItems) {
                double itemPrice = cartItem.getProductPrice();
                int quantity = cartItem.getQuantity();
                double itemTotal = itemPrice * quantity;
                totalAmount += itemTotal;
            }

            log.info("Calculated total amount: {}", totalAmount);

            // 4. Tạo order
            Order order = new Order();
            order.setEmail(emailId);
            order.setOrderDate(LocalDate.now());
            order.setTotalAmount(totalAmount);

            // Đặt trạng thái order dựa trên payment method
            if ("vnpay".equalsIgnoreCase(paymentMethod)) {
                order.setOrderStatus("PENDING"); // Chờ thanh toán
            } else if ("cod".equalsIgnoreCase(paymentMethod)) {
                order.setOrderStatus("Order Accepted !"); // COD: chấp nhận ngay
            } else {
                order.setOrderStatus("PROCESSING");
            }

            log.info("Order created (not saved yet): {}", order);

            // 5. Tạo payment - QUAN TRỌNG: Chỉ tạo nếu không phải VNPay
            Payment payment = null;
            if (!"vnpay".equalsIgnoreCase(paymentMethod)) {
                payment = new Payment();
                payment.setOrder(order);
                payment.setPaymentMethod(paymentMethod);
                payment.setStatus("PENDING");
                payment.setAmount(BigDecimal.valueOf(totalAmount));
                payment.setCreatedAt(LocalDateTime.now());

                payment = paymentRepo.save(payment);
                order.setPayment(payment);
                log.info("Payment created for non-VNPay: {}", payment);
            }

            // 6. Lưu order TRƯỚC
            Order savedOrder = orderRepo.save(order);
            log.info("Order saved with ID: {}", savedOrder.getOrderId());
            log.info("Saved order details: {}", savedOrder);

            // VNPay: Payment sẽ được tạo sau khi order được lưu
            if ("vnpay".equalsIgnoreCase(paymentMethod)) {
                log.info("VNPay payment will be created separately");
            }

            // 7. Tạo order items
            List<OrderItem> orderItems = new ArrayList<>();
            List<Product> productsToUpdate = new ArrayList<>();

            for (CartItem cartItem : cartItems) {
                // Tạo order item
                OrderItem orderItem = new OrderItem();
                orderItem.setProduct(cartItem.getProduct());
                orderItem.setQuantity(cartItem.getQuantity());
                orderItem.setDiscount(cartItem.getDiscount());
                orderItem.setOrderedProductPrice(cartItem.getProductPrice());
                orderItem.setOrder(savedOrder);
                orderItems.add(orderItem);

                // Chỉ cập nhật số lượng nếu là COD (đã thanh toán)
                // VNPay: chưa trừ kho vì chưa thanh toán
                if (!"vnpay".equalsIgnoreCase(paymentMethod)) {
                    Product product = cartItem.getProduct();
                    product.setQuantity(product.getQuantity() - cartItem.getQuantity());
                    productsToUpdate.add(product);
                }

                log.info("Order item created for product: {}, quantity: {}",
                        cartItem.getProduct().getProductName(), cartItem.getQuantity());
            }

            // 8. Lưu order items
            orderItemRepo.saveAll(orderItems);

            // Chỉ cập nhật products nếu không phải VNPay
            if (!"vnpay".equalsIgnoreCase(paymentMethod) && !productsToUpdate.isEmpty()) {
                productRepo.saveAll(productsToUpdate);
            }

            log.info("Saved {} order items", orderItems.size());

            // 9. Xóa cart items (vẫn xóa dù là VNPay hay COD)
            log.info("Deleting all cart items from cart: {}", cartId);
            cartItemRepo.deleteByCartId(cartId);
            log.info("Deleted all cart items successfully");

            // 10. Cập nhật lại totalPrice của cart về 0
            cart.setTotalPrice(0.0);
            cartRepo.save(cart);

            // 11. Tạo DTO response
            OrderDTO orderDTO = modelMapper.map(savedOrder, OrderDTO.class);
            orderItems.forEach(item -> orderDTO.getOrderItems().add(modelMapper.map(item, OrderItemDTO.class)));

            log.info("=== ORDER PLACED SUCCESSFULLY ===");
            return orderDTO;

        } catch (Exception e) {
            log.error("Error in placeOrder: ", e);
            throw e;
        }
    }

    @Override
    public OrderDTO confirmPayment(Long orderId, String paymentStatus) {
        log.info("Confirming payment for order: {}, status: {}", orderId, paymentStatus);

        Order order = orderRepo.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order", "orderId", orderId));

        // Cập nhật trạng thái order
        if ("SUCCESS".equalsIgnoreCase(paymentStatus)) {
            order.setOrderStatus("Order Accepted !");

            // Trừ số lượng sản phẩm trong kho
            updateProductQuantities(order);
        } else {
            order.setOrderStatus("PAYMENT_FAILED");
        }

        Order updatedOrder = orderRepo.save(order);
        log.info("Order {} payment confirmed with status: {}", orderId, paymentStatus);

        return modelMapper.map(updatedOrder, OrderDTO.class);
    }

    private void updateProductQuantities(Order order) {
        for (OrderItem orderItem : order.getOrderItems()) {
            Product product = orderItem.getProduct();
            int orderedQuantity = orderItem.getQuantity();
            int currentQuantity = product.getQuantity();

            if (currentQuantity < orderedQuantity) {
                throw new APIException("Sản phẩm " + product.getProductName() +
                        " không đủ số lượng trong kho");
            }

            product.setQuantity(currentQuantity - orderedQuantity);
            productRepo.save(product);

            log.info("Updated product quantity: {} - {} = {}",
                    product.getProductName(), currentQuantity, product.getQuantity());
        }
    }

    @Override
    public List<OrderDTO> getOrdersByUser(String emailId) {
        log.info("Getting orders for user: {}", emailId);
        List<Order> orders = orderRepo.findAllByEmail(emailId);

        List<OrderDTO> orderDTOs = orders.stream()
                .map(order -> modelMapper.map(order, OrderDTO.class))
                .collect(Collectors.toList());

        if (orderDTOs.size() == 0) {
            throw new APIException("No orders placed yet by the user with email: " + emailId);
        }

        log.info("Found {} orders for user: {}", orderDTOs.size(), emailId);
        return orderDTOs;
    }

    @Override
    public OrderDTO getOrder(String emailId, Long orderId) {
        log.info("Getting order: {} for user: {}", orderId, emailId);
        Order order = orderRepo.findOrderByEmailAndOrderId(emailId, orderId);

        if (order == null) {
            log.error("Order not found: {} for user: {}", orderId, emailId);
            throw new ResourceNotFoundException("Order", "orderId", orderId);
        }

        return modelMapper.map(order, OrderDTO.class);
    }

    @Override
    public OrderResponse getAllOrders(Integer pageNumber, Integer pageSize, String sortBy, String sortOrder) {
        log.info("Getting all orders - page: {}, size: {}, sortBy: {}, sortOrder: {}",
                pageNumber, pageSize, sortBy, sortOrder);

        Sort sortByAndOrder = sortOrder.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending()
                : Sort.by(sortBy).descending();

        Pageable pageDetails = PageRequest.of(pageNumber, pageSize, sortByAndOrder);
        Page<Order> pageOrders = orderRepo.findAll(pageDetails);
        List<Order> orders = pageOrders.getContent();

        List<OrderDTO> orderDTOs = orders.stream()
                .map(order -> modelMapper.map(order, OrderDTO.class))
                .collect(Collectors.toList());

        if (orderDTOs.size() == 0) {
            throw new APIException("No orders placed yet by the users");
        }

        OrderResponse orderResponse = new OrderResponse();
        orderResponse.setContent(orderDTOs);
        orderResponse.setPageNumber(pageOrders.getNumber());
        orderResponse.setPageSize(pageOrders.getSize());
        orderResponse.setTotalElements(pageOrders.getTotalElements());
        orderResponse.setTotalPages(pageOrders.getTotalPages());
        orderResponse.setLastPage(pageOrders.isLast());

        log.info("Found {} orders total", pageOrders.getTotalElements());
        return orderResponse;
    }

    @Override
    public OrderDTO updateOrder(String emailId, Long orderId, String orderStatus) {
        log.info("Updating order: {} for user: {} to status: {}", orderId, emailId, orderStatus);
        Order order = orderRepo.findOrderByEmailAndOrderId(emailId, orderId);

        if (order == null) {
            log.error("Order not found for update: {} for user: {}", orderId, emailId);
            throw new ResourceNotFoundException("Order", "orderId", orderId);
        }

        order.setOrderStatus(orderStatus);
        Order updatedOrder = orderRepo.save(order);

        log.info("Order updated successfully: {}", orderId);
        return modelMapper.map(updatedOrder, OrderDTO.class);
    }

}