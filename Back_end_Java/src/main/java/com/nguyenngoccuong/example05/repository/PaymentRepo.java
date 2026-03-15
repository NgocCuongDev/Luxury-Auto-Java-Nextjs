package com.nguyenngoccuong.example05.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.nguyenngoccuong.example05.entity.Order;
import com.nguyenngoccuong.example05.entity.Payment;

import java.util.Optional;

@Repository
public interface PaymentRepo extends JpaRepository<Payment, Long> {
    Optional<Payment> findByOrder(Order order);
    Optional<Payment> findByGatewayTransactionId(String transactionId);

    // Thêm method kiểm tra bằng orderId
    @Query("SELECT p FROM Payment p WHERE p.order.orderId = :orderId")
    Optional<Payment> findByOrderId(@Param("orderId") Long orderId);
    
    boolean existsByOrder(Order order);
    
    boolean existsByOrder_OrderId(Long orderId);
}