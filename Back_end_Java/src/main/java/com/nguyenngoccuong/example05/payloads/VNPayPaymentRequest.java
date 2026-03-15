package com.nguyenngoccuong.example05.payloads;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class VNPayPaymentRequest {
    private String orderId;
    private Double amount;  // Thêm trường này
    private String customerEmail;
    private String customerName;
    private String customerPhone;
    private String returnUrl; // Optional
}