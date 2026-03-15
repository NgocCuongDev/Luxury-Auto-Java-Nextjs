package com.nguyenngoccuong.example05.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Data
@Table(name = "payments")
@AllArgsConstructor
@NoArgsConstructor
public class Payment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long paymentId;

    @OneToOne
    @JoinColumn(name = "order_id", referencedColumnName = "orderId")
    private Order order;

    @NotBlank
    @Size(min = 3, message = "Payment method must contain atleast 3 characters")
    private String paymentMethod; // VNPAY, COD, CREDIT_CARD, etc.
    
    private String status; // PENDING, SUCCESS, FAILED, CANCELLED
    
    private BigDecimal amount;
    
    @Column(name = "gateway_transaction_id")
    private String gatewayTransactionId; // Mã giao dịch từ VNPay
    
    @Column(name = "gateway_response", columnDefinition = "TEXT")
    private String gatewayResponse; // Raw response từ gateway
    
    @Column(name = "failure_reason")
    private String failureReason;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "paid_at")
    private LocalDateTime paidAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
    
    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}