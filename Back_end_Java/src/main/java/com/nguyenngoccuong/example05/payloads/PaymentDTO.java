package com.nguyenngoccuong.example05.payloads;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PaymentDTO {
    private Long paymentId;
    private String paymentMethod;
    private String paymentStatus;
    private BigDecimal amount;
    private String gatewayTransactionId;
    private LocalDateTime createdAt;
    private LocalDateTime paidAt;
    private Long orderId;
}