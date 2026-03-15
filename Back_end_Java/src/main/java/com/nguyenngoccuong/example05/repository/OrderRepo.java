package com.nguyenngoccuong.example05.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.nguyenngoccuong.example05.entity.Order;

@Repository
public interface OrderRepo extends JpaRepository<Order, Long> {

    @Query("SELECT o FROM Order o WHERE o.email = ?1 AND o.orderId = ?2")
    Order findOrderByEmailAndOrderId(String email, Long orderId);

    List<Order> findAllByEmail(String emailId);
    
    // Phương thức tìm Order theo ID (Long) - vì Order entity có orderId là Long
    Optional<Order> findById(Long orderId);
    
    // Nếu bạn muốn tìm theo String, cần thêm trường orderCode vào Order entity
    // Hoặc tạo query method
    @Query("SELECT o FROM Order o WHERE CAST(o.orderId AS string) = ?1")
    Optional<Order> findByOrderIdString(String orderId);
}